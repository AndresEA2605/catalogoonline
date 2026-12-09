alter table public.stores
  add column surface_color text
    check (surface_color is null or surface_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column body_color text
    check (body_color is null or body_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column muted_color text
    check (muted_color is null or muted_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column muted_text_color text
    check (muted_text_color is null or muted_text_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column primary_color text
    check (primary_color is null or primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column primary_text_color text
    check (primary_text_color is null or primary_text_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column accent_color text
    check (accent_color is null or accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column border_color text
    check (border_color is null or border_color ~ '^#[0-9A-Fa-f]{6}$');

create or replace function public.enforce_product_image_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  image_count integer;
begin
  perform 1
  from public.products
  where id = new.product_id
  for update;

  select count(*) into image_count
  from public.product_images
  where product_id = new.product_id;

  if image_count >= 3 then
    raise exception 'Un producto puede tener máximo 3 imágenes.'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger enforce_product_image_limit
  before insert on public.product_images
  for each row execute function public.enforce_product_image_limit();
