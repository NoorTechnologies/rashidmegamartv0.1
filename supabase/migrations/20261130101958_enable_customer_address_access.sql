-- Re-enable customer-owned address management after the account feature is restored.
-- Row Level Security policies already restrict every operation to auth.uid() = user_id.
grant select, insert, update, delete on table public.customer_addresses to authenticated;
