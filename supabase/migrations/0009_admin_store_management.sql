-- CATALOGO - Admin-only store creation and profile/store administration.
-- Requiring a Supabase invitation avoids promoting a self-registered user if signup settings change.

alter table public.profiles
  add column role text not null default 'customer'
  constraint profiles_role_check check (role in ('customer', 'admin'));

create table public.admin_email_allowlist (
  email text primary key check (email = lower(trim(email)))
);

alter table public.admin_email_allowlist enable row level security;
revoke all on public.admin_email_allowlist from anon, authenticated;

insert into public.admin_email_allowlist (email)
values ('dreasymanagment@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create or replace function public.assign_allowlisted_admin_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  verified_email text;
begin
  select lower(u.email)
    into verified_email
  from auth.users u
  where u.id = new.id
    and u.invited_at is not null
    and u.email_confirmed_at is not null;

  if verified_email is not null and exists (
    select 1
    from public.admin_email_allowlist a
    where a.email = verified_email
  ) then
    new.role := 'admin';
  end if;

  return new;
end;
$$;

revoke all on function public.assign_allowlisted_admin_role() from public, anon, authenticated;

create trigger assign_allowlisted_admin_role
  before insert on public.profiles
  for each row execute function public.assign_allowlisted_admin_role();

create or replace function public.promote_verified_allowlisted_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.invited_at is not null
    and new.email_confirmed_at is not null
    and exists (
    select 1
    from public.admin_email_allowlist a
    where a.email = lower(new.email)
  ) then
    update public.profiles
    set role = 'admin'
    where id = new.id
      and role <> 'admin';
  end if;

  return new;
end;
$$;

revoke all on function public.promote_verified_allowlisted_admin() from public, anon, authenticated;

create trigger promote_verified_allowlisted_admin
  after insert or update on auth.users
  for each row execute function public.promote_verified_allowlisted_admin();

update public.profiles p
set role = 'admin'
from auth.users u
join public.admin_email_allowlist a on a.email = lower(u.email)
where p.id = u.id
  and u.invited_at is not null
  and u.email_confirmed_at is not null
  and p.role <> 'admin';

-- The role is assigned only by trusted database-side provisioning.
revoke insert, update, delete on public.profiles from authenticated;
grant insert (id, email, full_name, avatar_url) on public.profiles to authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;

create policy "profiles_select_admin"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

drop policy "stores_insert_own" on public.stores;

create policy "stores_select_admin"
  on public.stores for select
  to authenticated
  using (public.is_admin());

create policy "stores_insert_admin"
  on public.stores for insert
  to authenticated
  with check (public.is_admin());

create policy "stores_update_admin"
  on public.stores for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
