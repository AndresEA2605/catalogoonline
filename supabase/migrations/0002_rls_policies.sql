-- CATALOGO - Sprint 1: Row Level Security (RLS) Policies
-- Principle: Strictly isolate private seller data by owner_id; allow public read ONLY for published stores & products.

grant usage on schema public to anon, authenticated;

-- Explicit table grants (row access is enforced by RLS policies below)
grant select on public.stores, public.products, public.product_images, public.categories, public.product_categories, public.purchase_links, public.store_domains to anon;
grant select, insert, update, delete on public.profiles, public.stores, public.products, public.product_images, public.categories, public.product_categories, public.purchase_links, public.store_domains to authenticated;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.categories enable row level security;
alter table public.product_categories enable row level security;
alter table public.purchase_links enable row level security;
alter table public.store_domains enable row level security;

-- ============================================================================
-- 1. profiles
-- ============================================================================
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ============================================================================
-- 2. stores
-- ============================================================================
create policy "stores_select_own"
  on public.stores for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "stores_select_published"
  on public.stores for select
  to anon, authenticated
  using (is_published = true);

create policy "stores_insert_own"
  on public.stores for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "stores_update_own"
  on public.stores for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "stores_delete_own"
  on public.stores for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- ============================================================================
-- 3. products
-- ============================================================================
create policy "products_select_own"
  on public.products for select
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "products_select_published"
  on public.products for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.is_published = true
    )
  );

create policy "products_insert_own"
  on public.products for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "products_update_own"
  on public.products for update
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "products_delete_own"
  on public.products for delete
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 4. product_images
-- ============================================================================
create policy "product_images_select_own"
  on public.product_images for select
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "product_images_select_published"
  on public.product_images for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and p.is_published = true
        and s.is_published = true
    )
  );

create policy "product_images_insert_own"
  on public.product_images for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "product_images_update_own"
  on public.product_images for update
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "product_images_delete_own"
  on public.product_images for delete
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 5. categories
-- ============================================================================
create policy "categories_select_own"
  on public.categories for select
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "categories_select_published"
  on public.categories for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.is_published = true
    )
  );

create policy "categories_insert_own"
  on public.categories for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "categories_update_own"
  on public.categories for update
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "categories_delete_own"
  on public.categories for delete
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 6. product_categories
-- ============================================================================
create policy "product_categories_select_own"
  on public.product_categories for select
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "product_categories_select_published"
  on public.product_categories for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and p.is_published = true
        and s.is_published = true
    )
  );

create policy "product_categories_insert_own"
  on public.product_categories for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.products p
      join public.categories c on c.id = category_id
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and c.store_id = p.store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "product_categories_delete_own"
  on public.product_categories for delete
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 7. purchase_links
-- ============================================================================
create policy "purchase_links_select_own"
  on public.purchase_links for select
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "purchase_links_select_published"
  on public.purchase_links for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and p.is_published = true
        and s.is_published = true
    )
  );

create policy "purchase_links_insert_own"
  on public.purchase_links for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "purchase_links_update_own"
  on public.purchase_links for update
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "purchase_links_delete_own"
  on public.purchase_links for delete
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      join public.stores s on s.id = p.store_id
      where p.id = product_id
        and s.owner_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 8. store_domains
-- ============================================================================
create policy "store_domains_select_own"
  on public.store_domains for select
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "store_domains_select_verified_published"
  on public.store_domains for select
  to anon, authenticated
  using (
    is_verified = true
    and exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.is_published = true
    )
  );

create policy "store_domains_insert_own"
  on public.store_domains for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "store_domains_update_own"
  on public.store_domains for update
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );

create policy "store_domains_delete_own"
  on public.store_domains for delete
  to authenticated
  using (
    exists (
      select 1
      from public.stores s
      where s.id = store_id
        and s.owner_id = (select auth.uid())
    )
  );
