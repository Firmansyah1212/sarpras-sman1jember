-- ============================================================
-- Modul PRESTASI SISWA (akademik & non-akademik)
-- Jalankan di Supabase Dashboard > SQL Editor.
-- ============================================================

-- 1. Akun yang boleh memakai modul prestasi -------------------
-- Akun dibuat dulu di Authentication > Users, lalu didaftarkan di sini (ganti emailnya):
--
--   insert into public.prestasi_user (user_id, nama)
--   select id, 'Operator Prestasi' from auth.users
--   where lower(email) = lower('prestasi@contoh.sch.id')
--   on conflict (user_id) do nothing;
--
-- Akun ini HANYA bisa membuka menu Prestasi (tidak bisa sarpras, inventaris, kurasi, BK).
-- Satu akun, satu peran: jangan daftarkan akun yang sama di bk_guru dan prestasi_user.
create table if not exists public.prestasi_user (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nama text,
  created_at timestamptz not null default now()
);

-- 2. Data prestasi -------------------------------------------
create table if not exists public.prestasi (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kelas text not null,
  nama_lomba text not null,
  bidang text not null check (bidang in ('akademik', 'non_akademik')),
  tingkat text not null check (tingkat in ('internasional', 'nasional', 'provinsi', 'kabupaten', 'umum')),
  penyelenggara text,
  -- capaian boleh diketik bebas; pilihan bawaan disimpan sebagai kode (juara_1, harapan_3, emas, ...)
  capaian text not null check (char_length(capaian) between 2 and 60),
  tanggal_lomba date not null,
  semester text not null, -- mis. 2026/2027-1 (Jul-Des = 1, Jan-Jun = 2), dihitung dari tanggal lomba
  no_sertifikat text,
  link_sertifikat text,
  dicatat_oleh uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists prestasi_tanggal_idx on public.prestasi (tanggal_lomba desc);
create index if not exists prestasi_semester_idx on public.prestasi (semester);

-- 3. Keamanan ------------------------------------------------
-- RLS aktif tanpa policy: tabel tidak bisa dibaca/ditulis lewat kunci anon.
-- Aplikasi mengaksesnya dari server (service role) setelah memeriksa prestasi_user.
alter table public.prestasi_user enable row level security;
alter table public.prestasi enable row level security;

-- 4. (Opsional) Akun admin penuh (sarpras + kurasi + BK + prestasi) ----
-- Akun di bk_guru dengan akses_penuh = true otomatis juga boleh membuka menu Prestasi.

-- 5. Jika tabel prestasi SUDAH dibuat dari versi sebelumnya, jalankan ini sekali -----
alter table public.prestasi add column if not exists penyelenggara text;
alter table public.prestasi drop constraint if exists prestasi_capaian_check;
alter table public.prestasi add constraint prestasi_capaian_check check (char_length(capaian) between 2 and 60);
