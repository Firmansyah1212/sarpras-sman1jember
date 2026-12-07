'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';
import {
  FILE_FIELDS,
  KURASI_BUCKET,
  MAX_FILE_BYTES,
  PENGHARGAAN,
  STATUS_KURASI,
  allowedMimes,
  fileSpec,
  hasValidSignature,
  linkKey,
  normalizePhone,
  normalizeUrl,
  validateStep,
  type KurasiFileMeta,
  type KurasiSubmission,
  type StatusKurasi,
} from './kurasi-config';

export interface ActionResult {
  success: boolean;
  message: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_TOTAL_FILES = FILE_FIELDS.reduce((sum, f) => sum + f.max, 0);

const safeName = (name: string) =>
  name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_').slice(-80) || 'berkas';

// Baca maksimal `max` byte pertama dari respons (aman walau server mengabaikan header Range)
async function readHead(res: Response, max: number): Promise<Uint8Array> {
  const reader = res.body?.getReader();
  if (!reader) return new Uint8Array(await res.arrayBuffer()).slice(0, max);

  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < max) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      total += value.length;
    }
  } finally {
    reader.cancel().catch(() => {});
  }

  const out = new Uint8Array(Math.min(total, max));
  let offset = 0;
  for (const chunk of chunks) {
    const take = Math.min(chunk.length, out.length - offset);
    out.set(chunk.subarray(0, take), offset);
    offset += take;
    if (offset >= out.length) break;
  }
  return out;
}

// Pastikan setiap berkas benar-benar ada di penyimpanan dan isinya PDF/PNG asli
// (bukan file lain yang hanya diganti nama atau diberi tipe palsu).
async function verifyUploadedFiles(files: KurasiFileMeta[]): Promise<string | null> {
  const { data: signed, error } = await supabaseAdmin.storage
    .from(KURASI_BUCKET)
    .createSignedUrls(
      files.map((f) => f.path),
      120
    );
  if (error || !signed) return 'Gagal memeriksa berkas yang diunggah. Silakan coba lagi.';

  const urlByPath = new Map<string, string>();
  for (const s of signed) if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);

  const results = await Promise.all(
    files.map(async (f) => {
      const spec = fileSpec(f.field);
      const url = urlByPath.get(f.path);
      if (!spec || !url) return `Berkas "${f.name}" tidak ditemukan. Silakan unggah ulang.`;

      try {
        const res = await fetch(url, { headers: { Range: 'bytes=0-1023' }, cache: 'no-store' });
        if (!res.ok) return `Berkas "${f.name}" tidak ditemukan. Silakan unggah ulang.`;

        const head = await readHead(res, 1024);
        if (!hasValidSignature(spec.kind, head)) {
          return spec.kind === 'png'
            ? `"${f.name}" bukan berkas PNG yang valid.`
            : `"${f.name}" bukan berkas PDF yang valid.`;
        }
        return null;
      } catch {
        return `Gagal memeriksa berkas "${f.name}". Silakan coba lagi.`;
      }
    })
  );

  return results.find((r) => r !== null) ?? null;
}

async function removeFiles(paths: string[]) {
  if (paths.length === 0) return;
  try {
    await supabaseAdmin.storage.from(KURASI_BUCKET).remove(paths);
  } catch {
    /* abaikan: hanya pembersihan */
  }
}

/* ================================================================== */
/* PUBLIK: dipakai siswa                                               */
/* ================================================================== */

// Langkah 1: server membuat tautan unggah sementara. Berkas dikirim langsung dari
// browser ke Supabase sehingga tidak terkena batas ukuran request di Vercel.
export async function prepareKurasiUpload(
  metas: { field: string; name: string; size: number; type: string }[]
): Promise<{ success: boolean; message: string; id?: string; uploads?: { path: string; token: string }[] }> {
  try {
    if (!Array.isArray(metas) || metas.length === 0) {
      return { success: false, message: 'Tidak ada berkas yang akan diunggah.' };
    }
    if (metas.length > MAX_TOTAL_FILES) {
      return { success: false, message: 'Jumlah berkas terlalu banyak.' };
    }

    const perField: Record<string, number> = {};

    for (const m of metas) {
      const spec = fileSpec(m.field);
      if (!spec) return { success: false, message: 'Kolom berkas tidak dikenal.' };

      perField[m.field] = (perField[m.field] ?? 0) + 1;
      if (perField[m.field] > spec.max) {
        return { success: false, message: `${spec.label}: maksimal ${spec.max} berkas.` };
      }
      if (!allowedMimes(spec.kind).includes(m.type)) {
        return { success: false, message: `${spec.label}: format "${m.name}" tidak diizinkan.` };
      }
      if (!Number.isFinite(m.size) || m.size <= 0 || m.size > MAX_FILE_BYTES) {
        return { success: false, message: `"${m.name}" terlalu besar. Maksimal 10 MB per berkas.` };
      }
    }

    const id = randomUUID();

    const results = await Promise.all(
      metas.map(async (m) => {
        const path = `${id}/${m.field}/${randomUUID().slice(0, 8)}-${safeName(m.name)}`;
        const { data, error } = await supabaseAdmin.storage
          .from(KURASI_BUCKET)
          .createSignedUploadUrl(path);
        return { path, token: data?.token, error };
      })
    );

    const failed = results.find((r) => r.error || !r.token);
    if (failed) {
      return {
        success: false,
        message: `Gagal menyiapkan unggahan: ${failed.error?.message ?? 'tidak diketahui'}`,
      };
    }

    return {
      success: true,
      message: 'OK',
      id,
      uploads: results.map((r) => ({ path: r.path, token: r.token as string })),
    };
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : 'Terjadi kesalahan.' };
  }
}

// Dipanggil browser jika unggahan gagal di tengah jalan
export async function discardKurasiUpload(id: string, paths: string[]): Promise<void> {
  if (!UUID_RE.test(id) || !Array.isArray(paths)) return;
  await removeFiles(paths.filter((p) => typeof p === 'string' && p.startsWith(`${id}/`)).slice(0, 100));
}

// Langkah 2: simpan data pengajuan
export async function submitKurasi(sub: KurasiSubmission): Promise<ActionResult> {
  try {
    // Kolom jebakan untuk bot: pura-pura berhasil
    if (sub.hp) return { success: true, message: 'Pengajuan berhasil dikirim.' };

    if (!UUID_RE.test(sub.id)) return { success: false, message: 'Pengajuan tidak valid. Silakan ulangi.' };

    // ---- berkas: pastikan milik pengajuan ini dan sesuai aturan ----
    const files: KurasiFileMeta[] = Array.isArray(sub.files) ? sub.files.slice(0, MAX_TOTAL_FILES) : [];
    const uploadedPaths = files.map((f) => f.path).filter((p) => typeof p === 'string' && p.startsWith(`${sub.id}/`));

    const fail = async (message: string): Promise<ActionResult> => {
      await removeFiles(uploadedPaths);
      return { success: false, message };
    };

    const fileCounts: Record<string, number> = {};
    const storedFiles: Record<string, { path: string; name: string; size: number; type: string }[]> = {};

    for (const f of files) {
      const spec = fileSpec(f.field);
      if (!spec) return fail('Kolom berkas tidak dikenal.');
      if (typeof f.path !== 'string' || !f.path.startsWith(`${sub.id}/${f.field}/`)) {
        return fail('Berkas tidak valid. Silakan ulangi pengajuan.');
      }
      if (!allowedMimes(spec.kind).includes(f.type) || !(f.size > 0 && f.size <= MAX_FILE_BYTES)) {
        return fail('Berkas tidak memenuhi syarat. Silakan ulangi pengajuan.');
      }
      fileCounts[f.field] = (fileCounts[f.field] ?? 0) + 1;
      (storedFiles[f.field] ??= []).push({
        path: f.path,
        name: String(f.name ?? '').slice(0, 120),
        size: f.size,
        type: f.type,
      });
    }

    // ---- isian: validasi ulang seluruh langkah ----
    const values: Record<string, string> = {};
    for (const [k, v] of Object.entries(sub.values ?? {})) {
      if (typeof v === 'string') values[k] = v.trim();
    }

    const penghargaan = Array.from(
      new Set((Array.isArray(sub.penghargaan_jenis) ? sub.penghargaan_jenis : []).filter((p) =>
        (PENGHARGAAN as readonly string[]).includes(p)
      ))
    );

    for (const step of [1, 2, 3, 4]) {
      const errs = validateStep(step, values, fileCounts, penghargaan);
      const first = Object.values(errs)[0];
      if (first) return fail(first);
    }
    if (!sub.pernyataan) return fail('Centang pernyataan kebenaran data terlebih dahulu.');

    const verifyError = await verifyUploadedFiles(files);
    if (verifyError) return fail(verifyError);

    const capaian = values.capaian_prestasi === 'Lainnya' ? values.capaian_lainnya : values.capaian_prestasi;

    // ---- cegah kiriman ganda untuk prestasi yang sama ----
    const { data: dup } = await supabaseAdmin
      .from('kurasi_prestasi')
      .select('id')
      .eq('nisn', values.nisn)
      .ilike('nama_ajang', values.nama_ajang)
      .ilike('nama_cabang', values.nama_cabang)
      .eq('capaian_prestasi', capaian)
      .limit(1);

    if (dup && dup.length > 0) {
      return fail('Pengajuan untuk prestasi ini sudah pernah dikirim sebelumnya.');
    }

    // ---- tautan bukti ----
    const tautan: Record<string, string> = {};
    for (const spec of FILE_FIELDS) {
      if (!spec.hasLink) continue;
      const t = (values[linkKey(spec.key)] ?? '').slice(0, 500);
      if (t) tautan[spec.key] = normalizeUrl(t);
    }

    const { error } = await supabaseAdmin.from('kurasi_prestasi').insert({
      id: sub.id,
      nama_lengkap: values.nama_lengkap,
      kelas_tingkat: values.kelas_tingkat,
      jurusan: values.jurusan,
      nisn: values.nisn,
      nis: values.nis,
      tanggal_lahir: values.tanggal_lahir,
      agama: values.agama,
      no_hp: normalizePhone(values.no_hp),
      email: values.email.toLowerCase(),
      alamat: values.alamat,
      jenis_prestasi: values.jenis_prestasi,
      capaian_prestasi: capaian,
      semester: Number(values.semester),
      nama_ajang: values.nama_ajang,
      nama_cabang: values.nama_cabang,
      bidang_lomba: values.bidang_lomba,
      tingkat_lomba: values.tingkat_lomba,
      kepesertaan: values.kepesertaan,
      deskripsi: values.deskripsi,
      nama_penyelenggara: values.nama_penyelenggara,
      tanggal_mulai: values.tanggal_mulai,
      tanggal_selesai: values.tanggal_selesai,
      website_penyelenggara: values.website_penyelenggara ? normalizeUrl(values.website_penyelenggara) : null,
      website_ajang: values.website_ajang ? normalizeUrl(values.website_ajang) : null,
      frekuensi: values.frekuensi,
      penghargaan_jenis: penghargaan,
      tingkatan_seleksi: values.tingkatan_seleksi,
      tahapan_seleksi: values.tahapan_seleksi || null,
      tautan,
      files: storedFiles,
    });

    if (error) {
      return fail(
        error.code === '23505'
          ? 'Pengajuan ini sudah tersimpan. Silakan muat ulang halaman.'
          : `Gagal menyimpan pengajuan: ${error.message}`
      );
    }

    revalidatePath('/admin/kurasi', 'layout');
    return { success: true, message: 'Pengajuan kurasi berhasil dikirim.' };
  } catch (e) {
    return { success: false, message: e instanceof Error ? e.message : 'Terjadi kesalahan.' };
  }
}

/* ================================================================== */
/* ADMIN                                                               */
/* ================================================================== */
async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

const NOT_LOGGED_IN: ActionResult = {
  success: false,
  message: 'Sesi berakhir. Silakan login kembali sebagai admin.',
};

export async function updateKurasiStatus(
  id: string,
  status: StatusKurasi,
  catatan: string
): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;
  if (!UUID_RE.test(id)) return { success: false, message: 'Data tidak valid.' };
  if (!(STATUS_KURASI as readonly string[]).includes(status)) {
    return { success: false, message: 'Status tidak valid.' };
  }

  const { error } = await supabaseAdmin
    .from('kurasi_prestasi')
    .update({
      status,
      catatan_admin: String(catatan ?? '').trim().slice(0, 1000) || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) return { success: false, message: `Gagal menyimpan: ${error.message}` };

  revalidatePath('/admin/kurasi', 'layout');
  return { success: true, message: 'Status pengajuan diperbarui.' };
}

export async function deleteKurasi(id: string): Promise<ActionResult> {
  const user = await getAdminUser();
  if (!user) return NOT_LOGGED_IN;
  if (!UUID_RE.test(id)) return { success: false, message: 'Data tidak valid.' };

  const { data: row } = await supabaseAdmin
    .from('kurasi_prestasi')
    .select('files')
    .eq('id', id)
    .maybeSingle();

  const paths = Object.values((row?.files ?? {}) as Record<string, { path: string }[]>)
    .flat()
    .map((f) => f.path)
    .filter((p) => typeof p === 'string' && p.startsWith(`${id}/`));

  const { error } = await supabaseAdmin.from('kurasi_prestasi').delete().eq('id', id);
  if (error) return { success: false, message: `Gagal menghapus: ${error.message}` };

  await removeFiles(paths);

  revalidatePath('/admin/kurasi', 'layout');
  return { success: true, message: 'Pengajuan berhasil dihapus.' };
}
