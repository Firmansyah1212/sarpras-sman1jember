-- ============================================================
-- Penjurusan kelas X -> XI (cek jurusan dengan NIS + tanggal lahir)
-- Jalankan di Supabase -> SQL Editor.
--
-- Tanggal lahir TIDAK disimpan apa adanya: yang tersimpan hanya sidik (HMAC-SHA256)
-- dari NIS + tanggal lahir. Jadi kalau isi tabel bocor, tanggal lahir siswa tidak terbaca.
-- Tabel hanya bisa diakses server (service role); RLS aktif tanpa policy.
-- ============================================================

create table if not exists public.penjurusan (
  nis          text primary key,              -- NIS tanpa nol di depan
  nama         text not null,
  jurusan      text not null check (jurusan in ('HUMANIORA','IPA','IPS','KESEHATAN','TEKNIK')),
  kelas_asal   text,                          -- mis. X.1
  kelas_tujuan text,                          -- mis. XI IPA 1
  lahir_hash   text not null,
  updated_at   timestamptz not null default now()
);

alter table public.penjurusan enable row level security;

-- Pembatas percobaan: mencegah tebak-tebakan tanggal lahir
create table if not exists public.penjurusan_percobaan (
  id     bigint generated always as identity primary key,
  kunci  text not null,                       -- "ip:<sidik>" atau "nis:<nis>"
  waktu  timestamptz not null default now()
);

create index if not exists penjurusan_percobaan_idx on public.penjurusan_percobaan (kunci, waktu);

alter table public.penjurusan_percobaan enable row level security;
