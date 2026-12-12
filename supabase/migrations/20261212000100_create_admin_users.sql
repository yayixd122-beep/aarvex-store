begin;

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role = 'admin')
);

alter table public.admin_users enable row level security;

revoke all on table public.admin_users from public, anon, authenticated, service_role;
grant select on table public.admin_users to authenticated;

create policy "Administrators can read their own membership"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

commit;
