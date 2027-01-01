// Aturan kenaikan kelas (murni, tanpa database).
//  X   -> XI  : memakai kelas tujuan dari data penjurusan (mis. "XI IPA 1")
//  XI  -> XII : awalan kelas diganti (XI IPA 1 -> XII IPA 1, 11 IPS 2 -> 12 IPS 2)
//  XII -> lulus (dinonaktifkan)

export type Tingkat = 'X' | 'XI' | 'XII';

const AWAL = /^(\s*)(XII|XI|X|12|11|10)(?=$|[^A-Za-z0-9])/i;
const KE_TINGKAT: Record<string, Tingkat> = { X: 'X', XI: 'XI', XII: 'XII', '10': 'X', '11': 'XI', '12': 'XII' };

export function tingkatDari(kelas: string): Tingkat | null {
  const m = AWAL.exec(kelas ?? '');
  return m ? KE_TINGKAT[m[2].toUpperCase()] : null;
}

export type Aksi =
  | { jenis: 'naik'; dari: Tingkat; kelasBaru: string }
  | { jenis: 'lulus'; dari: 'XII' }
  | { jenis: 'butuh'; dari: 'X' } // kelas X, tetapi belum ada data penjurusan
  | { jenis: 'lewati'; dari: null }; // kelas tidak dikenali

export function tentukanKenaikan(kelas: string, tujuanPenjurusan: string | null): Aksi {
  const t = tingkatDari(kelas);
  if (t === 'XII') return { jenis: 'lulus', dari: 'XII' };
  if (t === 'XI') {
    const m = AWAL.exec(kelas)!;
    const angka = /^\d/.test(m[2]);
    return { jenis: 'naik', dari: 'XI', kelasBaru: kelas.replace(AWAL, `${m[1]}${angka ? '12' : 'XII'}`).trim() };
  }
  if (t === 'X') {
    const tujuan = (tujuanPenjurusan ?? '').replace(/\s+/g, ' ').trim().toUpperCase();
    if (tujuan && tingkatDari(tujuan) === 'XI') return { jenis: 'naik', dari: 'X', kelasBaru: tujuan };
    return { jenis: 'butuh', dari: 'X' };
  }
  return { jenis: 'lewati', dari: null };
}

// Tahun ajaran yang dimulai pada tahun kalender ini, mis. 2027 -> "2027/2028"
export function tahunAjaranTujuan(hariIni: string): string {
  const y = Number(hariIni.slice(0, 4));
  return `${y}/${y + 1}`;
}

// Kenaikan kelas hanya boleh dijalankan menjelang/awal tahun ajaran baru (Mei-September)
export function jendelaKenaikan(hariIni: string): boolean {
  const m = Number(hariIni.slice(5, 7));
  return m >= 5 && m <= 9;
}

export const PILIHAN_TAHUN_ALUMNI = [1, 2, 3, 5] as const;
