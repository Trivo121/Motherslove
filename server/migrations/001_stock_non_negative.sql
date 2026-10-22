-- 001: stock can never go negative
--
-- Run this in the Supabase SQL editor. It is safe to run on the live database:
-- no products currently have negative stock, so the constraint validates
-- without rewriting any rows.
--
-- Why: application code now totals the quantity requested per product before
-- checking stock (see checkout_cart in api/routes/orders.py), so the known
-- oversell path is closed. This constraint is the backstop for the remaining
-- concurrency race, where two simultaneous checkouts for the last item can
-- both pass the check. With this in place that race fails loudly with a
-- database error instead of silently corrupting inventory.
--
-- Remove the constraint with:
--   ALTER TABLE products DROP CONSTRAINT products_stock_non_negative;

ALTER TABLE products
    ADD CONSTRAINT products_stock_non_negative CHECK (stock >= 0);

-- Sanity check before adding it — this must return 0 rows:
--   SELECT id, name, stock FROM products WHERE stock < 0;
