alter table public.stores
  add column whatsapp_number text,
  add column instagram_username text,
  add constraint stores_whatsapp_number_format
    check (whatsapp_number is null or whatsapp_number ~ '^[1-9][0-9]{7,14}$'),
  add constraint stores_instagram_username_format
    check (instagram_username is null or instagram_username ~ '^[A-Za-z0-9._]{1,30}$');
