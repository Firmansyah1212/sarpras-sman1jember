'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';
import {
  ALLOWED_LOGO_TYPES,
  LOGO_BUCKET,
  MAX_ALAMAT_LENGTH,
  MAX_LOGO_SIZE,
  MAX_NAMA_LENGTH,
  TAHUN_MAX,
  TAHUN_MIN,
} from './pengaturan-config';

export interface SavePengaturanResult {
  success: boolean;
  message: string;
}

// Pastikan isi file benar-benar gambar PNG/JPG/WEBP (bukan sekadar ekstensi/MIME palsu)
function detectImageType(bytes: Uint8Array): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && // RIFF
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50   // WEBP
  ) {
    return 'image/webp';
  }
  return null;
}

export async function savePengaturan(formData: FormData): Promise<SavePengaturanResult> {
  // ------------------------------------------------------------
  // 1. Hanya admin (user yang sudah login) yang boleh mengubah
  // ------------------------------------------------------------
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: 'Sesi berakhir. Silakan login kembali sebagai admin.' };
  }

  // ------------------------------------------------------------
  // 2. Validasi input teks
  // ------------------------------------------------------------
  const nama = ((formData.get('nama_sekolah') as string) || '').trim();
  const alamat = ((formData.get('alamat_sekolah') as string) || '').trim();
  const tahunMulai = Number(formData.get('tahun_mulai'));

  if (!nama) return { success: false, message: 'Nama sekolah wajib diisi.' };
  if (nama.length > MAX_NAMA_LENGTH) {
    return { success: false, message: `Nama sekolah maksimal ${MAX_NAMA_LENGTH} karakter.` };
  }
  if (alamat.length > MAX_ALAMAT_LENGTH) {
    return { success: false, message: `Alamat maksimal ${MAX_ALAMAT_LENGTH} karakter.` };
  }
  if (!Number.isInteger(tahunMulai) || tahunMulai < TAHUN_MIN || tahunMulai > TAHUN_MAX) {
    return { success: false, message: 'Tahun pelajaran tidak valid.' };
  }
  const tahunPelajaran = `${tahunMulai}/${tahunMulai + 1}`;

  // ------------------------------------------------------------
  // 3. Ambil logo lama (untuk dihapus bila diganti)
  // ------------------------------------------------------------
  const { data: current } = await supabaseAdmin
    .from('pengaturan_sekolah')
    .select('logo_url, logo_path')
    .eq('id', 1)
    .maybeSingle();

  let logoUrl: string | null = current?.logo_url ?? null;
  let logoPath: string | null = current?.logo_path ?? null;
  const oldLogoPath = current?.logo_path ?? null;

  let newUploadedPath: string | null = null;
  let removeOldLogo = false;

  // ------------------------------------------------------------
  // 4. Logo baru (opsional) atau hapus logo
  // ------------------------------------------------------------
  const file = formData.get('logo') as File | null;
  const hapusLogo = formData.get('hapus_logo') === '1';

  if (file && typeof file !== 'string' && file.size > 0) {
    if (file.size > MAX_LOGO_SIZE) {
      return { success: false, message: 'Ukuran logo maksimal 2 MB.' };
    }
    if (!(file.type in ALLOWED_LOGO_TYPES)) {
      return { success: false, message: 'Format logo harus PNG, JPG, atau WEBP.' };
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const realType = detectImageType(buffer);

    if (!realType) {
      return { success: false, message: 'File bukan gambar PNG, JPG, atau WEBP yang valid.' };
    }

    const ext = ALLOWED_LOGO_TYPES[realType];
    const path = `logo-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(LOGO_BUCKET)
      .upload(path, buffer, {
        contentType: realType,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { success: false, message: `Gagal mengunggah logo: ${uploadError.message}` };
    }

    const { data: pub } = supabaseAdmin.storage.from(LOGO_BUCKET).getPublicUrl(path);

    newUploadedPath = path;
    logoUrl = pub.publicUrl;
    logoPath = path;
    removeOldLogo = true;
  } else if (hapusLogo) {
    logoUrl = null;
    logoPath = null;
    removeOldLogo = true;
  }

  // ------------------------------------------------------------
  // 5. Simpan ke tabel
  // ------------------------------------------------------------
  const { error } = await supabaseAdmin.from('pengaturan_sekolah').upsert({
    id: 1,
    nama_sekolah: nama,
    alamat_sekolah: alamat,
    tahun_pelajaran: tahunPelajaran,
    logo_url: logoUrl,
    logo_path: logoPath,
    updated_at: new Date().toISOString(),
    updated_by: user.id,
  });

  if (error) {
    // Batalkan upload agar tidak ada file yatim
    if (newUploadedPath) {
      await supabaseAdmin.storage.from(LOGO_BUCKET).remove([newUploadedPath]);
    }
    return { success: false, message: `Gagal menyimpan pengaturan: ${error.message}` };
  }

  // Hapus file logo lama setelah data baru tersimpan
  if (removeOldLogo && oldLogoPath && oldLogoPath !== logoPath) {
    await supabaseAdmin.storage.from(LOGO_BUCKET).remove([oldLogoPath]);
  }

  // Sidebar & navbar ada di layout, jadi revalidasi seluruh layout
  revalidatePath('/', 'layout');

  return { success: true, message: 'Pengaturan sekolah berhasil disimpan.' };
}
