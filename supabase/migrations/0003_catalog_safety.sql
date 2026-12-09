-- Reserve infrastructure and authentication routes from use as store subdomains.
alter table public.stores
  add constraint stores_slug_not_reserved
  check (slug not in (
    'www', 'app', 'api', 'admin', 'dashboard', 'auth', 'login', 'register',
    'catalog', 'storefront'
  ));

-- A product may have only one primary image.
create unique index product_images_one_primary
  on public.product_images (product_id)
  where is_primary = true;
