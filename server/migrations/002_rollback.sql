-- Rollback for 002, sections 1 and 2.
--
-- This restores the state captured immediately before 002 was applied:
--   profiles / orders / order_items had ALL privileges granted to both
--   anon and authenticated, plus the two guest-INSERT policies.
--
-- Running this REOPENS the privilege-escalation path that 002 closed
-- (a logged-in customer being able to set their own profiles.role to 'admin').
-- Only use it if 002 broke something, and then fix forward.

BEGIN;

-- Section 1: profiles
REVOKE UPDATE (name, phone) ON public.profiles FROM authenticated;
GRANT UPDATE, INSERT, DELETE ON public.profiles TO anon, authenticated;

-- Section 2: orders / order_items
GRANT INSERT, UPDATE, DELETE ON public.orders      TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.order_items TO anon, authenticated;

CREATE POLICY "orders: user creates own"
    ON public.orders
    FOR INSERT
    TO public
    WITH CHECK ((auth.uid() = user_id) OR (user_id IS NULL));

CREATE POLICY "order_items: user inserts for own order"
    ON public.order_items
    FOR INSERT
    TO public
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id = order_items.order_id
          AND ((o.user_id = auth.uid()) OR (o.user_id IS NULL))
    ));

COMMIT;

-- Section 3 (the trigger) was never applied, so there is nothing to undo.
-- If you do apply it later, undo it with:
--   DROP TRIGGER IF EXISTS profiles_guard_privileged_columns ON public.profiles;
--   DROP FUNCTION IF EXISTS public.profiles_guard_privileged_columns();
