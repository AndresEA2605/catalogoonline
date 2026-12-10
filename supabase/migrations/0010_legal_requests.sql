do $$
begin
  if to_regprocedure('public.is_admin()') is null then
    raise exception 'Falta la migración 0009_admin_store_management.sql. Aplícala antes de 0010_legal_requests.sql.';
  end if;
end;
$$;

create table if not exists public.legal_requests (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique default (
    'CAT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))
  ),
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  email text not null check (char_length(email) between 3 and 254),
  request_type text not null check (
    request_type in ('personal_data', 'consumer', 'service', 'security', 'other')
  ),
  message text not null check (char_length(trim(message)) between 20 and 5000),
  privacy_notice_version text not null,
  status text not null default 'received' check (
    status in ('received', 'in_review', 'responded', 'closed')
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_legal_requests_created_at
  on public.legal_requests (created_at desc);

alter table public.legal_requests enable row level security;

revoke all on public.legal_requests from anon, authenticated;
grant select on public.legal_requests to authenticated;
grant update (status) on public.legal_requests to authenticated;

drop policy if exists "legal_requests_select_admin" on public.legal_requests;
create policy "legal_requests_select_admin"
  on public.legal_requests for select
  to authenticated
  using (public.is_admin());

drop policy if exists "legal_requests_update_admin" on public.legal_requests;
create policy "legal_requests_update_admin"
  on public.legal_requests for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists set_legal_requests_updated_at on public.legal_requests;
create trigger set_legal_requests_updated_at
  before update on public.legal_requests
  for each row execute function public.set_updated_at();
