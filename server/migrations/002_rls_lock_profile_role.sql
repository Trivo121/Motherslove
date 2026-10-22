-- 002: stop a customer from making themselves an admin
--
-- THE PROBLEM
--
-- RLS is correctly enabled on every table, and most policies are well written.
-- But the profiles UPDATE policy is row-level only:
--
--     USING (auth.uid() = id)   WITH CHECK (auth.uid() = id)
--
-- That controls WHICH ROW you may update, not WHICH COLUMNS. A Postgres RLS
-- policy cannot compare the old row to the new one on UPDATE, so it cannot
-- protect a single column -- and UPDATE is currently granted on every column
-- of profiles, including `role` and `approved`, to both anon and authenticated.
--
-- Confirmed by simulating a real customer's session (request.jwt.claims +
-- SET ROLE authenticated) and running:
--
--     UPDATE profiles SET role = 'admin' WHERE id = auth.uid();   -- 1 row
--     UPDATE profiles SET approved = true WHERE id = auth.uid();  -- 1 row
--
-- (That test was rolled back; nothing was changed.)
--
-- WHY IT MATTERS MORE THAN IT LOOKS
--
-- is_admin() is SECURITY DEFINER and reads profiles.role, and the FastAPI
-- backend reads the same column in get_current_admin (api/deps.py). So one
-- self-UPDATE gives a customer:
--   * every customer's orders and addresses via the REST API admin policies,
--   * product write access,
--   * and a pass through the new FastAPI admin gate.
-- Anyone can sign up, and the UPDATE policy does not check `approved`, so an
-- unapproved brand-new account can self-approve and escalate in one step.
--
-- SAFETY
--
-- The backend connects as `postgres`, which owns these tables and has
-- rolbypassrls, so none of the REVOKEs below affect it. The browser only ever
-- SELECTs from profiles (AuthContext.jsx, Login.jsx); every write already goes
-- through the API. Checked: the direct `.from('orders').insert(...)` calls in
-- the client are inside commented-out "SUPABASE WIRING" blocks, not live code.


-- =============================================================================
-- 1. REQUIRED -- take role and approved out of the browser's reach
-- =============================================================================
BEGIN;

REVOKE UPDATE, INSERT, DELETE ON public.profiles FROM anon, authenticated;

-- Re-grant only the two fields the API itself allows (ProfileUpdate in
-- server/schemas/user.py). The RLS policy still restricts this to the user's
-- own row; the column grant now restricts which fields they can touch.
GRANT UPDATE (name, phone) ON public.profiles TO authenticated;

COMMIT;


-- =============================================================================
-- 2. RECOMMENDED -- stop anonymous order injection
-- =============================================================================
-- These policies allow an INSERT when `user_id IS NULL`, which means anyone
-- holding the public anon key (it ships in the browser bundle) can insert
-- arbitrary rows straight into the orders table -- bypassing the server's price
-- calculation and stock checks, and able to set status to PROCESSING so a fake
-- order appears paid in the admin dashboard. They cannot read it back, but you
-- would see it.
--
-- Guest checkout does not need this: it runs entirely server-side through
-- POST /api/orders/checkout. Re-add a policy here only if you ever move order
-- creation into the browser.

BEGIN;

DROP POLICY IF EXISTS "orders: user creates own"            ON public.orders;
DROP POLICY IF EXISTS "order_items: user inserts for own order" ON public.order_items;

REVOKE INSERT, UPDATE, DELETE ON public.orders      FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.order_items FROM anon, authenticated;

COMMIT;


-- =============================================================================
-- 3. OPTIONAL -- belt and braces on the privileged columns
-- =============================================================================
-- Section 1 is sufficient, but column grants can be silently undone by a later
-- `GRANT ALL ON ... TO authenticated`, which is easy to run by accident. This
-- trigger enforces the same rule independently of grants and policies.

CREATE OR REPLACE FUNCTION public.profiles_guard_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- No JWT context means this is the backend (table owner) or a trusted
    -- SECURITY DEFINER path such as the signup trigger. Leave those alone.
    IF auth.uid() IS NULL THEN
        RETURN NEW;
    END IF;

    IF (NEW.role IS DISTINCT FROM OLD.role
        OR NEW.approved IS DISTINCT FROM OLD.approved)
       AND NOT public.is_admin() THEN
        RAISE EXCEPTION
            'Only an admin may change profiles.role or profiles.approved';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_privileged_columns ON public.profiles;
CREATE TRIGGER profiles_guard_privileged_columns
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.profiles_guard_privileged_columns();


-- =============================================================================
-- VERIFY
-- =============================================================================
-- (a) authenticated should now hold UPDATE on name and phone only, and anon
--     should hold no UPDATE at all:
--
--   SELECT grantee, privilege_type,
--          string_agg(column_name, ', ' ORDER BY column_name) AS cols
--   FROM   information_schema.column_privileges
--   WHERE  table_schema = 'public' AND table_name = 'profiles'
--     AND  grantee IN ('anon', 'authenticated')
--   GROUP  BY grantee, privilege_type
--   ORDER  BY grantee, privilege_type;
--
-- (b) The escalation must now fail. Run this as a block -- it rolls back:
--
--   BEGIN;
--     SELECT set_config('request.jwt.claims',
--       json_build_object('sub', (SELECT id FROM profiles WHERE role = 'customer' LIMIT 1),
--                         'role', 'authenticated')::text, true);
--     SET LOCAL ROLE authenticated;
--     UPDATE profiles SET role = 'admin' WHERE id = auth.uid();  -- expect: error / 0 rows
--   ROLLBACK;
--
-- (c) Confirm a normal profile edit still works through the API:
--     PUT /api/users/me with {"name": "...", "phone": "..."}
--
-- NOTE: there are also several exact-duplicate policies ("profiles: own select"
-- vs "profiles: user reads own", and similar on orders, order_items, products).
-- Permissive policies are OR-ed together, so these are untidy rather than
-- harmful. Left alone deliberately to keep this migration reviewable.
