-- ============================================================
-- BK: kenaikan kelas otomatis + pembersihan alumni
-- Jalankan SEKALI di Supabase -> SQL Editor. Aman dijalankan ulang.
-- ============================================================

-- Tanggal siswa menjadi nonaktif (mis. lulus); dasar pembersihan data alumni
alter table public.bk_siswa add column if not exists nonaktif_pada date;

-- Catatan kenaikan kelas per tahun ajaran: mencegah kenaikan dijalankan dua kali
create table if not exists public.bk_kenaikan (
  tahun_ajaran text primary key,               -- tahun ajaran tujuan, mis. "2027/2028"
  waktu        timestamptz not null default now(),
  naik         integer not null default 0,
  lulus        integer not null default 0,
  oleh         text
);
alter table public.bk_kenaikan enable row level security;

-- Seluruh kenaikan berjalan dalam SATU transaksi: kalau gagal di tengah, tidak ada yang berubah.
create or replace function public.bk_terapkan_kenaikan(p_tahun text, p_rencana jsonb, p_oleh text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_naik  integer := 0;
  v_lulus integer := 0;
begin
  -- Gagal (unique violation) bila tahun ajaran ini sudah pernah diproses
  insert into public.bk_kenaikan (tahun_ajaran, oleh) values (p_tahun, p_oleh);

  with r as (
    select * from jsonb_to_recordset(p_rencana) as x(nis text, kelas text, lulus boolean)
  )
  update public.bk_siswa s
     set kelas = r.kelas, updated_at = now()
    from r
   where s.nis = r.nis and coalesce(r.lulus, false) = false and r.kelas is not null and s.aktif;
  get diagnostics v_naik = row_count;

  with r as (
    select * from jsonb_to_recordset(p_rencana) as x(nis text, kelas text, lulus boolean)
  )
  update public.bk_siswa s
     set aktif = false, nonaktif_pada = current_date, updated_at = now()
    from r
   where s.nis = r.nis and coalesce(r.lulus, false) = true and s.aktif;
  get diagnostics v_lulus = row_count;

  update public.bk_kenaikan set naik = v_naik, lulus = v_lulus where tahun_ajaran = p_tahun;
  return jsonb_build_object('naik', v_naik, 'lulus', v_lulus);
end;
$$;

revoke all on function public.bk_terapkan_kenaikan(text, jsonb, text) from public, anon, authenticated;
grant execute on function public.bk_terapkan_kenaikan(text, jsonb, text) to service_role;
