import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';

// Peran akun yang sedang login:
//   tamu  = belum login
//   bk    = terdaftar di tabel bk_guru -> HANYA boleh memakai panel BK
//   admin = akun login lain (sarpras, inventaris, kurasi, pengaturan)
//   penuh = terdaftar di bk_guru dengan akses_penuh = true -> admin DAN panel BK
export type Peran = 'tamu' | 'admin' | 'bk' | 'penuh';

export async function getPeran(): Promise<{ user: { id: string } | null; peran: Peran }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { user: null, peran: 'tamu' };

    const { data, error } = await supabaseAdmin
      .from('bk_guru')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    // Tabel bk_guru belum dibuat (modul BK belum dipasang): perilaku lama, semua akun login = admin
    if (error) return { user, peran: 'admin' };
    if (!data) return { user, peran: 'admin' };
    return { user, peran: data.akses_penuh === true ? 'penuh' : 'bk' };
  } catch {
    return { user: null, peran: 'tamu' };
  }
}

// Untuk modul sarpras, inventaris, kurasi, dan pengaturan: akun BK TIDAK dianggap admin
export async function getAdminUser(): Promise<{ id: string } | null> {
  const { user, peran } = await getPeran();
  return user && (peran === 'admin' || peran === 'penuh') ? user : null;
}
