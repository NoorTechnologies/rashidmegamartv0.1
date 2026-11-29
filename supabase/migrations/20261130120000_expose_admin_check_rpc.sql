create or replace function public.is_current_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_current_admin() from public;
grant execute on function public.is_current_admin() to authenticated;
