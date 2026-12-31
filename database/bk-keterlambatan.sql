-- ============================================================
-- Modul BK: Catatan Keterlambatan Siswa (aturan 3x3)
-- Jalankan SEKALI lewat Supabase Dashboard > SQL Editor.
-- Aman dijalankan ulang (memakai "if not exists").
-- ============================================================

-- 1. Guru BK -------------------------------------------------
-- Hanya akun yang terdaftar di tabel ini yang bisa membuka menu BK.
-- Daftarkan akun guru BK SETELAH akunnya dibuat di
-- Supabase Dashboard > Authentication > Users. Contoh (ganti emailnya):
--
--   insert into public.bk_guru (user_id, nama)
--   select id, 'Nama Guru BK' from auth.users where email = 'guru.bk@contoh.sch.id'
--   on conflict (user_id) do nothing;
--
create table if not exists public.bk_guru (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nama text,
  akses_penuh boolean not null default false, -- true = akun ini juga boleh sarpras/inventaris/kurasi
  created_at timestamptz not null default now()
);
alter table public.bk_guru add column if not exists akses_penuh boolean not null default false;

-- 2. Data siswa ----------------------------------------------
-- Diisi lewat halaman "Data Siswa" (impor Excel). NIS menjadi kunci.
-- NIK / tanggal lahir sengaja TIDAK disimpan.
create table if not exists public.bk_siswa (
  id uuid primary key default gen_random_uuid(),
  nis text not null unique,
  nisn text,
  nama text not null,
  jk text check (jk in ('L', 'P')),
  kelas text not null,
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bk_siswa_kelas_idx on public.bk_siswa (kelas);
create index if not exists bk_siswa_nama_idx on public.bk_siswa (lower(nama));

-- 3. Catatan keterlambatan -----------------------------------
-- semester berbentuk "2026/2027-1": sejak pembaruan, "-1" berarti SELURUH tahun ajaran (Jul-Jun), ganjil dan genap dijumlahkan.
-- kelas = kelas siswa PADA SAAT kejadian (tetap benar walau siswa naik kelas).
-- Satu siswa hanya bisa tercatat satu kali per tanggal.
create table if not exists public.bk_keterlambatan (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid not null references public.bk_siswa (id) on delete cascade,
  kelas text not null,
  tanggal date not null,
  jam_datang time not null,
  alasan text not null,
  semester text not null,
  dicatat_oleh uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (siswa_id, tanggal)
);

create index if not exists bk_keterlambatan_semester_idx on public.bk_keterlambatan (semester, siswa_id);
create index if not exists bk_keterlambatan_tanggal_idx on public.bk_keterlambatan (tanggal);

-- 4. Panggilan orang tua -------------------------------------
-- tahap 1 = setelah 3x terlambat, tahap 2 = setelah 6x, tahap 3 = setelah 9x.
-- hadir: null = belum/terjadwal, true = hadir, false = tidak hadir.
create table if not exists public.bk_panggilan (
  id uuid primary key default gen_random_uuid(),
  siswa_id uuid not null references public.bk_siswa (id) on delete cascade,
  semester text not null,
  tahap smallint not null check (tahap between 1 and 3),
  tanggal date not null,
  jam time,
  hadir boolean,
  dicatat_oleh uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (siswa_id, semester, tahap)
);

create index if not exists bk_panggilan_semester_idx on public.bk_panggilan (semester);

-- 5. Keamanan ------------------------------------------------
-- RLS aktif tanpa policy: tabel tidak bisa dibaca/ditulis lewat kunci anon.
-- Aplikasi mengaksesnya dari server (service role) setelah memeriksa bk_guru.
alter table public.bk_guru enable row level security;
alter table public.bk_siswa enable row level security;
alter table public.bk_keterlambatan enable row level security;
alter table public.bk_panggilan enable row level security;
