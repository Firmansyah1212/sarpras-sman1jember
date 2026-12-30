import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';

// Akses modul BK dibatasi untuk akun yang terdaftar di tabel bk_guru
// (bukan semua akun yang bisa login sebagai admin).
export type AksesBk =
  | { status: 'ok'; userId: string }
  | { status: 'login' } // belum login
  | { status: 'bukan_bk' } // sudah login, tetapi bukan guru BK
  | { status: 'setup'; error: string }; // tabel belum dibuat / query gagal

export async function cekAksesBk(): Promise<AksesBk> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: 'login' };

    const { data, error } = await supabaseAdmin
      .from('bk_guru')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) return { status: 'setup', error: error.message };
    return data ? { status: 'ok', userId: user.id } : { status: 'bukan_bk' };
  } catch (e) {
    return { status: 'setup', error: e instanceof Error ? e.message : 'Gagal memeriksa akses.' };
  }
}

// Untuk halaman: belum login -> ke halaman login; selain itu dikembalikan agar halaman menampilkan pesan
export async function requireBkPage(next = '/admin/bk'): Promise<Exclude<AksesBk, { status: 'login' }>> {
  const akses = await cekAksesBk();
  if (akses.status === 'login') redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  return akses;
}
