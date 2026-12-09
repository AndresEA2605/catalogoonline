insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalogo-media',
  'catalogo-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "catalogo_media_insert_owned"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'catalogo-media'
  and (storage.foldername(objects.name))[1] = (select auth.uid()::text)
  and exists (
    select 1
    from public.stores s
    where s.id::text = (storage.foldername(objects.name))[2]
      and s.owner_id = (select auth.uid())
  )
  and (
    (
      (storage.foldername(objects.name))[3] = 'products'
      and exists (
        select 1
        from public.products p
        join public.stores s on s.id = p.store_id
        where p.id::text = (storage.foldername(objects.name))[4]
          and s.id::text = (storage.foldername(objects.name))[2]
          and s.owner_id = (select auth.uid())
      )
    )
    or (storage.foldername(objects.name))[3] in ('store-logo', 'store-cover')
  )
);
