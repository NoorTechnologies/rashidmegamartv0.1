alter table public.kit_items add column if not exists unit_price numeric(12,2);
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'kit_items_unit_price_nonnegative' and conrelid = 'public.kit_items'::regclass) then
    alter table public.kit_items add constraint kit_items_unit_price_nonnegative check (unit_price is null or unit_price >= 0);
  end if;
end $$;
