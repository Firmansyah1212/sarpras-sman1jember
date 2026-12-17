import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';
import { supabaseAdmin } from './supabase/admin';

// Akses modul Prestasi: akun di tabel prestasi_user, atau akun admin penuh (bk_guru.akses_penuh).
export type AksesPrestasi =
  | { status: 'ok'; userId: string }
  | { status: 'login' } // belum login
  | { status: 'bukan_prestasi' } // sudah login, tetapi tidak berhak
  | { status: 'setup'; error: string }; // tabel belum dibuat / query gagal

export async function cekAksesPrestasi(): Promise<AksesPrestasi> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { status: 'login' };

    const [pr, bk] = await Promise.all([
      supabaseAdmin.from('prestasi_user').select('user_id').eq('user_id', user.id).maybeSingle(),
      supabaseAdmin.from('bk_guru').select('*').eq('user_id', user.id).maybeSingle(),
    ]);

    // Admin penuh selalu boleh. Error pada bk_guru (modul BK belum dipasang) diabaikan.
    if (!bk.error && bk.data?.akses_penuh === true) return { status: 'ok', userId: user.id };
    if (pr.error) return { status: 'setup', error: pr.error.message };
    return pr.data ? { status: 'ok', userId: user.id } : { status: 'bukan_prestasi' };
  } catch (e) {
    return { status: 'setup', error: e instanceof Error ? e.message : 'Gagal memeriksa akses.' };
  }
}

export async function requirePrestasiPage(next = '/admin/prestasi'): Promise<Exclude<AksesPrestasi, { status: 'login' }>> {
  const akses = await cekAksesPrestasi();
  if (akses.status === 'login') redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  return akses;
}
