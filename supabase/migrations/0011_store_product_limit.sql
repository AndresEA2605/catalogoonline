do $$
begin
  if exists (
    select 1
    from public.products
    group by store_id
    having count(*) > 100
  ) then
    raise exception 'Hay catálogos con más de 100 productos. Reduce esos catálogos antes de aplicar el límite.';
  end if;
end;
$$;

create or replace function public.enforce_store_product_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_products bigint;
begin
  if tg_op = 'UPDATE' and new.store_id = old.store_id then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.store_id::text, 0)
  );

  select count(*)
    into existing_products
  from public.products
  where store_id = new.store_id;

  if existing_products >= 100 then
    raise exception using
      errcode = '23514',
      message = 'STORE_PRODUCT_LIMIT_REACHED: cada catálogo puede tener máximo 100 productos.';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_store_product_limit() from public, anon, authenticated;

create trigger enforce_store_product_limit
  before insert or update of store_id on public.products
  for each row execute function public.enforce_store_product_limit();
