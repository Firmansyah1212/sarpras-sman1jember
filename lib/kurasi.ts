import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { KURASI_BUCKET, type KurasiRow, type KurasiStoredFile } from './kurasi-config';

export type KurasiListItem = Pick<
  KurasiRow,
  | 'id' | 'created_at' | 'status' | 'nama_lengkap' | 'kelas_tingkat' | 'jurusan' | 'nisn' | 'nis'
  | 'no_hp' | 'email' | 'jenis_prestasi' | 'capaian_prestasi' | 'semester' | 'nama_ajang'
  | 'nama_cabang' | 'tingkat_lomba' | 'bidang_lomba' | 'nama_penyelenggara' | 'kepesertaan'
  | 'tanggal_mulai' | 'tanggal_selesai'
>;

const LIST_COLUMNS =
  'id, created_at, status, nama_lengkap, kelas_tingkat, jurusan, nisn, nis, no_hp, email, jenis_prestasi, capaian_prestasi, semester, nama_ajang, nama_cabang, tingkat_lomba, bidang_lomba, nama_penyelenggara, kepesertaan, tanggal_mulai, tanggal_selesai';

export async function getKurasiList(): Promise<{ data: KurasiListItem[]; error: string | null }> {
  noStore();
  try {
    const { data, error } = await supabaseAdmin
      .from('kurasi_prestasi')
      .select(LIST_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(2000);

    if (error) return { data: [], error: error.message };
    return { data: (data ?? []) as KurasiListItem[], error: null };
  } catch (e) {
    return { data: [], error: e instanceof Error ? e.message : 'Gagal memuat data.' };
  }
}

export type KurasiFileWithUrl = KurasiStoredFile & { url: string | null };

export interface KurasiDetail {
  row: KurasiRow;
  filesWithUrl: Record<string, KurasiFileWithUrl[]>;
}

export async function getKurasiDetail(id: string): Promise<KurasiDetail | null> {
  noStore();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const { data, error } = await supabaseAdmin
    .from('kurasi_prestasi')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) return null;
  const row = data as KurasiRow;

  // Bucket privat: buat tautan sementara (1 jam) agar admin bisa membuka berkas
  const allFiles = Object.values(row.files ?? {}).flat();
  const urlByPath = new Map<string, string>();

  if (allFiles.length > 0) {
    const { data: signed } = await supabaseAdmin.storage
      .from(KURASI_BUCKET)
      .createSignedUrls(
        allFiles.map((f) => f.path),
        3600
      );
    for (const s of signed ?? []) {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    }
  }

  const filesWithUrl: Record<string, KurasiFileWithUrl[]> = {};
  for (const [field, list] of Object.entries(row.files ?? {})) {
    filesWithUrl[field] = list.map((f) => ({ ...f, url: urlByPath.get(f.path) ?? null }));
  }

  return { row, filesWithUrl };
}
