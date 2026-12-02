-- Jalankan sekali melalui Supabase Dashboard > SQL Editor.
-- Satu instalasi aplikasi = satu identitas sekolah.

create table if not exists public.school_settings (
  id boolean primary key default true check (id = true),
  school_name text not null default 'SMA Negeri 1 Jember',
  school_address text not null default '',
  academic_year text not null default '2026/2027',
  logo_url text,
  updated_at timestamptz not null default now()
);

insert into public.school_settings (id)
values (true)
on conflict (id) do nothing;

alter table public.school_settings enable row level security;

-- Bucket logo sekolah. File dapat dibaca publik karena logo sekolah
-- memang ditampilkan pada halaman aplikasi.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'school-assets',
  'school-assets',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
