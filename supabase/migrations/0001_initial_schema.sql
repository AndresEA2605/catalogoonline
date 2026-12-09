-- CATALOGO - Sprint 1: Initial Database Schema
-- Tables: profiles, stores, products, product_images, categories, product_categories, purchase_links, store_domains

create extension if not exists "pgcrypto";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profile when a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. stores
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  cover_url text,
  currency char(3) not null default 'USD',
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint stores_name_not_empty check (char_length(trim(name)) > 0),
  constraint stores_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint stores_currency_uppercase check (currency ~ '^[A-Z]{3}$')
);

create index idx_stores_owner_id on public.stores (owner_id);
create index idx_stores_published_slug on public.stores (slug) where is_published = true;

create trigger set_stores_updated_at
  before update on public.stores
  for each row execute function public.set_updated_at();

-- 3. products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  price numeric(12, 2),
  currency char(3),
  sku text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint products_store_slug_unique unique (store_id, slug),
  constraint products_name_not_empty check (char_length(trim(name)) > 0),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint products_price_non_negative check (price is null or price >= 0),
  constraint products_currency_uppercase check (currency is null or currency ~ '^[A-Z]{3}$')
);

create index idx_products_store_id on public.products (store_id);
create index idx_products_store_published_order on public.products (store_id, is_published, sort_order);

create trigger set_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 4. product_images
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_key text,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint product_images_url_not_empty check (char_length(trim(url)) > 0)
);

create index idx_product_images_product_order on public.product_images (product_id, sort_order);

create trigger set_product_images_updated_at
  before update on public.product_images
  for each row execute function public.set_updated_at();

-- 5. categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint categories_store_slug_unique unique (store_id, slug),
  constraint categories_name_not_empty check (char_length(trim(name)) > 0),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index idx_categories_store_order on public.categories (store_id, sort_order);

create trigger set_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- 6. product_categories
create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (product_id, category_id)
);

create index idx_product_categories_category_id on public.product_categories (category_id);

-- 7. purchase_links
create table public.purchase_links (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  url text not null,
  platform text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint purchase_links_label_not_empty check (char_length(trim(label)) > 0),
  constraint purchase_links_url_http check (url ~* '^https?://')
);

create index idx_purchase_links_product_order on public.purchase_links (product_id, sort_order);

create trigger set_purchase_links_updated_at
  before update on public.purchase_links
  for each row execute function public.set_updated_at();

-- 8. store_domains
create table public.store_domains (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  domain text not null unique,
  is_primary boolean not null default false,
  is_verified boolean not null default false,
  verification_token text,
  verified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint store_domains_domain_lowercase check (domain = lower(trim(domain))),
  constraint store_domains_domain_not_empty check (char_length(trim(domain)) > 0)
);

create index idx_store_domains_store_id on public.store_domains (store_id);
create index idx_store_domains_verified_domain on public.store_domains (domain) where is_verified = true;

create trigger set_store_domains_updated_at
  before update on public.store_domains
  for each row execute function public.set_updated_at();
