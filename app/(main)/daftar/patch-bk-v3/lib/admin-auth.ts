import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';

// Peran akun yang sedang login:
//   tamu  = belum login
//   bk    = terdaftar di tabel bk_guru -> HANYA boleh memakai panel BK
//   admin = akun login lain (sarpras, inventaris, kurasi, pengaturan)
export type Peran = 'tamu' | 'admin' | 'bk';

export async function getPeran(): Promise<{ user: { id: string } | null; peran: Peran }> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { user: null, peran: 'tamu' };

    const { data, error } = await supabaseAdmin
      .from('bk_guru')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    // Tabel bk_guru belum dibuat (modul BK belum dipasang): perilaku lama, semua akun login = admin
    if (error) return { user, peran: 'admin' };
    return { user, peran: data ? 'bk' : 'admin' };
  } catch {
    return { user: null, peran: 'tamu' };
  }
}

// Untuk modul sarpras, inventaris, kurasi, dan pengaturan: akun BK TIDAK dianggap admin
export async function getAdminUser(): Promise<{ id: string } | null> {
  const { user, peran } = await getPeran();
  return user && peran === 'admin' ? user : null;
}
