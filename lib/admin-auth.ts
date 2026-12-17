import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';

// Peran akun yang sedang login:
//   tamu     = belum login
//   bk       = terdaftar di bk_guru -> HANYA boleh memakai panel BK
//   prestasi = terdaftar di prestasi_user -> HANYA boleh memakai menu Prestasi
//   penuh    = bk_guru.akses_penuh = true -> sarpras, inventaris, kurasi, pengaturan, BK, dan Prestasi
//   admin    = akun login lain (sarpras, inventaris, kurasi, pengaturan)
export type Peran = 'tamu' | 'admin' | 'bk' | 'prestasi' | 'penuh';

export async function getPeran(): Promise<{ user: { id: string } | null; peran: Peran }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { user: null, peran: 'tamu' };

    const [bk, prestasi] = await Promise.all([
      supabaseAdmin.from('bk_guru').select('*').eq('user_id', user.id).maybeSingle(),
      supabaseAdmin.from('prestasi_user').select('user_id').eq('user_id', user.id).maybeSingle(),
    ]);

    // Tabel bk_guru belum dibuat (modul BK belum dipasang): perilaku lama, semua akun login = admin
    if (bk.error) return { user, peran: 'admin' };
    if (bk.data) return { user, peran: bk.data.akses_penuh === true ? 'penuh' : 'bk' };
    // Tabel prestasi_user belum ada -> error diabaikan (akun dianggap admin)
    if (!prestasi.error && prestasi.data) return { user, peran: 'prestasi' };
    return { user, peran: 'admin' };
  } catch {
    return { user: null, peran: 'tamu' };
  }
}

// Untuk modul sarpras, inventaris, kurasi, dan pengaturan: akun BK dan Prestasi TIDAK dianggap admin
export async function getAdminUser(): Promise<{ id: string } | null> {
  const { user, peran } = await getPeran();
  return user && (peran === 'admin' || peran === 'penuh') ? user : null;
}

// Halaman tujuan untuk akun yang dibatasi (bk / prestasi); null untuk peran lain
export function halamanKhusus(peran: Peran): string | null {
  if (peran === 'bk') return '/admin/bk';
  if (peran === 'prestasi') return '/admin/prestasi';
  return null;
}
