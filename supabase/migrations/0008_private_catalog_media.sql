update storage.buckets
set public = false
where id = 'catalogo-media';

grant select on storage.objects to anon, authenticated;

create policy "catalogo_media_select_owned"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'catalogo-media'
  and exists (
    select 1
    from public.stores s
    where s.id::text = (storage.foldername(objects.name))[2]
      and s.owner_id = (select auth.uid())
      and s.owner_id::text = (storage.foldername(objects.name))[1]
  )
);

create policy "catalogo_media_select_published"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'catalogo-media'
  and (
    (
      (storage.foldername(objects.name))[3] in ('store-logo', 'store-cover')
      and exists (
        select 1
        from public.stores s
        where s.id::text = (storage.foldername(objects.name))[2]
          and s.owner_id::text = (storage.foldername(objects.name))[1]
          and s.is_published = true
      )
    )
    or (
      (storage.foldername(objects.name))[3] = 'products'
      and exists (
        select 1
        from public.products p
        join public.stores s on s.id = p.store_id
        where p.id::text = (storage.foldername(objects.name))[4]
          and s.id::text = (storage.foldername(objects.name))[2]
          and s.owner_id::text = (storage.foldername(objects.name))[1]
          and p.is_published = true
          and s.is_published = true
      )
    )
  )
);

update public.stores
set logo_url = regexp_replace(
  logo_url,
  '^https?://[^/]+/storage/v1/object/public/catalogo-media/',
  '/api/media/'
)
where logo_url ~ '^https?://[^/]+/storage/v1/object/public/catalogo-media/';

update public.stores
set cover_url = regexp_replace(
  cover_url,
  '^https?://[^/]+/storage/v1/object/public/catalogo-media/',
  '/api/media/'
)
where cover_url ~ '^https?://[^/]+/storage/v1/object/public/catalogo-media/';

update public.product_images
set url = regexp_replace(
  url,
  '^https?://[^/]+/storage/v1/object/public/catalogo-media/',
  '/api/media/'
)
where url ~ '^https?://[^/]+/storage/v1/object/public/catalogo-media/';
