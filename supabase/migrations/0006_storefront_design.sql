alter table public.stores
  add column cover_position_x smallint not null default 50
    check (cover_position_x between 0 and 100),
  add column cover_position_y smallint not null default 50
    check (cover_position_y between 0 and 100),
  add column background_color text
    check (background_color is null or background_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column heading_color text
    check (heading_color is null or heading_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column subtitle_color text
    check (subtitle_color is null or subtitle_color ~ '^#[0-9A-Fa-f]{6}$'),
  add column heading_font text not null default 'sans'
    check (heading_font in ('sans', 'serif', 'rounded', 'mono')),
  add column subtitle_font text not null default 'sans'
    check (subtitle_font in ('sans', 'serif', 'rounded', 'mono'));
