import { unstable_noStore as noStore } from 'next/cache';
import { supabaseAdmin } from './supabase/admin';
import { todayWIB } from './jadwal';
import {
  awalAkhirBulan,
  hhmm,
  hitungStatus,
  rentangSemester,
  semesterDari,
  urutKelas,
  type KeterlambatanItem,
  type PanggilanItem,
  type SiswaBk,
  type StatusBK,
} from './bk-config';

const PAGE = 1000; // batas baris per permintaan di Supabase

// Ambil SEMUA baris (Supabase hanya mengembalikan maksimal 1000 baris per permintaan)
async function ambilSemua<T>(buat: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < 200_000; from += PAGE) {
    const { data, error } = await buat(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as T[];
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

const pecah = <T,>(arr: T[], n: number) => {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
};

const satu = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null);

export type Hasil<T> = { data: T; error: null } | { data: null; error: string };
const galat = (e: unknown): { data: null; error: string } => ({
  data: null,
  error: e instanceof Error ? e.message : 'Gagal memuat data.',
});

// ------------------------------------------------------------
// Data siswa
// ------------------------------------------------------------
export async function getKelasList(): Promise<string[]> {
  noStore();
  try {
    const rows = await ambilSemua<{ kelas: string }>((a, b) =>
      supabaseAdmin.from('bk_siswa').select('kelas').eq('aktif', true).order('id').range(a, b)
    );
    return Array.from(new Set(rows.map((r) => r.kelas))).sort(urutKelas);
  } catch {
    return [];
  }
}

export interface StatSiswa {
  aktif: number;
  nonaktif: number;
  perKelas: { kelas: string; jumlah: number }[];
}

export async function getStatSiswa(): Promise<Hasil<StatSiswa>> {
  noStore();
  try {
    const rows = await ambilSemua<{ kelas: string; aktif: boolean }>((a, b) =>
      supabaseAdmin.from('bk_siswa').select('kelas, aktif').order('id').range(a, b)
    );
    const per = new Map<string, number>();
    let aktif = 0;
    for (const r of rows) {
      if (!r.aktif) continue;
      aktif++;
      per.set(r.kelas, (per.get(r.kelas) ?? 0) + 1);
    }
    return {
      data: {
        aktif,
        nonaktif: rows.length - aktif,
        perKelas: Array.from(per, ([kelas, jumlah]) => ({ kelas, jumlah })).sort((x, y) => urutKelas(x.kelas, y.kelas)),
      },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}

// ------------------------------------------------------------
// Riwayat terbaru (halaman input)
// ------------------------------------------------------------
export interface RiwayatBaris extends KeterlambatanItem {
  kelas: string;
  nama: string;
  nis: string;
}

export async function getRiwayatTerbaru(limit = 15): Promise<Hasil<RiwayatBaris[]>> {
  noStore();
  try {
    const { data, error } = await supabaseAdmin
      .from('bk_keterlambatan')
      .select('id, tanggal, jam_datang, alasan, kelas, siswa:bk_siswa(nama, nis)')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return { data: null, error: error.message };

    const rows = (data ?? []).map((r: any) => {
      const s = satu<{ nama: string; nis: string }>(r.siswa);
      return {
        id: r.id,
        tanggal: r.tanggal,
        jam_datang: hhmm(r.jam_datang),
        alasan: r.alasan,
        kelas: r.kelas,
        nama: s?.nama ?? '-',
        nis: s?.nis ?? '',
      } as RiwayatBaris;
    });
    return { data: rows, error: null };
  } catch (e) {
    return galat(e);
  }
}

// ------------------------------------------------------------
// Rekap bulanan
// ------------------------------------------------------------
export interface RekapSiswa {
  siswa_id: string;
  nis: string;
  nama: string;
  kelas: string;
  bulanIni: number;
  semesterTotal: number;
  status: StatusBK;
  kejadian: KeterlambatanItem[];
}

export interface RekapKelas {
  kelas: string;
  kejadian: number;
  siswa: number;
}

export interface RekapBulan {
  ym: string;
  semester: string;
  totalKejadian: number;
  totalSiswa: number;
  perKelas: RekapKelas[];
  perSiswa: RekapSiswa[];
}

export async function getRekapBulan(ym: string): Promise<Hasil<RekapBulan>> {
  noStore();
  try {
    const semester = semesterDari(`${ym}-01`);
    const { awal, akhir } = rentangSemester(semester);
    const bulan = awalAkhirBulan(ym);

    // Semua keterlambatan dalam tahun ajaran: dipakai untuk hitungan bulan ini sekaligus hitungan 3x3 tahun ajaran
    const rows = await ambilSemua<any>((a, b) =>
      supabaseAdmin
        .from('bk_keterlambatan')
        .select('id, siswa_id, kelas, tanggal, jam_datang, alasan, siswa:bk_siswa(nis, nama)')
        .gte('tanggal', awal)
        .lte('tanggal', akhir)
        .order('tanggal', { ascending: true })
        .order('id', { ascending: true })
        .range(a, b)
    );

    const panggilan = await ambilSemua<{ siswa_id: string; tahap: number }>((a, b) =>
      supabaseAdmin.from('bk_panggilan').select('siswa_id, tahap').eq('semester', semester).order('id').range(a, b)
    );
    const tahapPerSiswa = new Map<string, number[]>();
    for (const p of panggilan) tahapPerSiswa.set(p.siswa_id, [...(tahapPerSiswa.get(p.siswa_id) ?? []), p.tahap]);

    const totalSemester = new Map<string, number>();
    const per = new Map<string, RekapSiswa>();

    for (const r of rows) {
      totalSemester.set(r.siswa_id, (totalSemester.get(r.siswa_id) ?? 0) + 1);
      if (r.tanggal < bulan.awal || r.tanggal > bulan.akhir) continue;

      const s = satu<{ nis: string; nama: string }>(r.siswa);
      let item = per.get(r.siswa_id);
      if (!item) {
        item = {
          siswa_id: r.siswa_id,
          nis: s?.nis ?? '',
          nama: s?.nama ?? '-',
          kelas: r.kelas,
          bulanIni: 0,
          semesterTotal: 0,
          status: hitungStatus(0, []),
          kejadian: [],
        };
        per.set(r.siswa_id, item);
      }
      item.bulanIni++;
      item.kelas = r.kelas; // kelas terakhir pada bulan tsb
      item.kejadian.push({ id: r.id, tanggal: r.tanggal, jam_datang: hhmm(r.jam_datang), alasan: r.alasan });
    }

    const perSiswa = Array.from(per.values()).map((s) => {
      const total = totalSemester.get(s.siswa_id) ?? 0;
      return { ...s, semesterTotal: total, status: hitungStatus(total, tahapPerSiswa.get(s.siswa_id) ?? []) };
    });
    perSiswa.sort((a, b) => b.bulanIni - a.bulanIni || a.nama.localeCompare(b.nama, 'id'));

    const kelasMap = new Map<string, RekapKelas>();
    for (const s of perSiswa) {
      const k = kelasMap.get(s.kelas) ?? { kelas: s.kelas, kejadian: 0, siswa: 0 };
      k.kejadian += s.bulanIni;
      k.siswa += 1;
      kelasMap.set(s.kelas, k);
    }

    return {
      data: {
        ym,
        semester,
        totalKejadian: perSiswa.reduce((n, s) => n + s.bulanIni, 0),
        totalSiswa: perSiswa.length,
        perKelas: Array.from(kelasMap.values()).sort((a, b) => b.kejadian - a.kejadian || urutKelas(a.kelas, b.kelas)),
        perSiswa,
      },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}

// ------------------------------------------------------------
// Panggilan orang tua
// ------------------------------------------------------------
export interface PanggilanSiswa {
  siswa: Pick<SiswaBk, 'id' | 'nis' | 'nama' | 'kelas' | 'aktif'>;
  status: StatusBK;
  panggilan: PanggilanItem[]; // yang sudah dijadwalkan
}

export interface DataPanggilan {
  semester: string;
  items: PanggilanSiswa[];
}

// Siswa dengan minimal 3x terlambat pada tahun ajaran tsb
export async function getDataPanggilan(semester: string): Promise<Hasil<DataPanggilan>> {
  noStore();
  try {
    const rows = await ambilSemua<{ siswa_id: string }>((a, b) =>
      supabaseAdmin.from('bk_keterlambatan').select('siswa_id').eq('semester', semester).order('id').range(a, b)
    );
    const jumlah = new Map<string, number>();
    for (const r of rows) jumlah.set(r.siswa_id, (jumlah.get(r.siswa_id) ?? 0) + 1);

    const ids = Array.from(jumlah).filter(([, n]) => n >= 3).map(([id]) => id);
    if (ids.length === 0) return { data: { semester, items: [] }, error: null };

    const siswaRows: any[] = [];
    for (const grup of pecah(ids, 100)) {
      const { data, error } = await supabaseAdmin
        .from('bk_siswa')
        .select('id, nis, nama, kelas, aktif')
        .in('id', grup);
      if (error) throw new Error(error.message);
      siswaRows.push(...(data ?? []));
    }

    const pRows = await ambilSemua<any>((a, b) =>
      supabaseAdmin
        .from('bk_panggilan')
        .select('id, siswa_id, semester, tahap, tanggal, jam, hadir')
        .eq('semester', semester)
        .order('id')
        .range(a, b)
    );
    const pPerSiswa = new Map<string, PanggilanItem[]>();
    for (const p of pRows) {
      const item: PanggilanItem = { ...p, jam: p.jam ? hhmm(p.jam) : null };
      pPerSiswa.set(p.siswa_id, [...(pPerSiswa.get(p.siswa_id) ?? []), item]);
    }

    const items: PanggilanSiswa[] = siswaRows.map((s) => {
      const panggilan = (pPerSiswa.get(s.id) ?? []).sort((a, b) => a.tahap - b.tahap);
      return { siswa: s, panggilan, status: hitungStatus(jumlah.get(s.id) ?? 0, panggilan.map((p) => p.tahap)) };
    });

    // Yang perlu tindakan lebih dulu: tindak lanjut, lalu panggilan belum dijadwalkan, lalu terbanyak
    const prioritas = (x: PanggilanSiswa) => (x.status.tindakLanjut ? 0 : x.status.tahapBelumDipanggil.length > 0 ? 1 : 2);
    items.sort(
      (a, b) =>
        prioritas(a) - prioritas(b) ||
        b.status.jumlah - a.status.jumlah ||
        urutKelas(a.siswa.kelas, b.siswa.kelas) ||
        a.siswa.nama.localeCompare(b.siswa.nama, 'id')
    );

    return { data: { semester, items }, error: null };
  } catch (e) {
    return galat(e);
  }
}

// ------------------------------------------------------------
// Surat panggilan
// ------------------------------------------------------------
export interface DataSurat {
  panggilan: PanggilanItem;
  siswa: SiswaBk;
  keterlambatan: KeterlambatanItem[];
}

export async function getDataSurat(panggilanId: string): Promise<DataSurat | null> {
  noStore();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(panggilanId)) return null;

  const { data: p } = await supabaseAdmin
    .from('bk_panggilan')
    .select('id, siswa_id, semester, tahap, tanggal, jam, hadir')
    .eq('id', panggilanId)
    .maybeSingle();
  if (!p) return null;

  const { data: siswa } = await supabaseAdmin
    .from('bk_siswa')
    .select('id, nis, nisn, nama, jk, kelas, aktif')
    .eq('id', p.siswa_id)
    .maybeSingle();
  if (!siswa) return null;

  const { awal, akhir } = rentangSemester(p.semester);
  const { data: k } = await supabaseAdmin
    .from('bk_keterlambatan')
    .select('id, tanggal, jam_datang, alasan')
    .eq('siswa_id', p.siswa_id)
    .gte('tanggal', awal)
    .lte('tanggal', akhir)
    .order('tanggal', { ascending: true })
    .limit(500);

  return {
    panggilan: { ...p, jam: p.jam ? hhmm(p.jam) : null } as PanggilanItem,
    siswa: siswa as SiswaBk,
    keterlambatan: (k ?? []).map((r: any) => ({ ...r, jam_datang: hhmm(r.jam_datang) })),
  };
}

// ------------------------------------------------------------
// Ringkasan angka untuk halaman input
// ------------------------------------------------------------
export interface RingkasanBk {
  semester: string;
  hariIni: number;
  bulanIni: number;
  semesterIni: number;
  perluPanggilan: number; // siswa dengan panggilan jatuh tempo yang belum dijadwalkan
  tindakLanjut: number; // siswa dengan lebih dari 9x terlambat
}

export async function getRingkasanBk(): Promise<Hasil<RingkasanBk>> {
  noStore();
  try {
    const hariIni = todayWIB();
    const semester = semesterDari(hariIni);
    const bulan = hariIni.slice(0, 7);

    const rows = await ambilSemua<{ siswa_id: string; tanggal: string }>((a, b) =>
      supabaseAdmin.from('bk_keterlambatan').select('siswa_id, tanggal').eq('semester', semester).order('id').range(a, b)
    );
    const panggilan = await ambilSemua<{ siswa_id: string; tahap: number }>((a, b) =>
      supabaseAdmin.from('bk_panggilan').select('siswa_id, tahap').eq('semester', semester).order('id').range(a, b)
    );

    const jumlah = new Map<string, number>();
    let nHari = 0;
    let nBulan = 0;
    for (const r of rows) {
      jumlah.set(r.siswa_id, (jumlah.get(r.siswa_id) ?? 0) + 1);
      if (r.tanggal === hariIni) nHari++;
      if (r.tanggal.startsWith(bulan)) nBulan++;
    }
    const tahap = new Map<string, number[]>();
    for (const p of panggilan) tahap.set(p.siswa_id, [...(tahap.get(p.siswa_id) ?? []), p.tahap]);

    let perluPanggilan = 0;
    let tindakLanjut = 0;
    for (const [id, n] of jumlah) {
      const s = hitungStatus(n, tahap.get(id) ?? []);
      if (s.tahapBelumDipanggil.length > 0) perluPanggilan++;
      if (s.tindakLanjut) tindakLanjut++;
    }

    return {
      data: { semester, hariIni: nHari, bulanIni: nBulan, semesterIni: rows.length, perluPanggilan, tindakLanjut },
      error: null,
    };
  } catch (e) {
    return galat(e);
  }
}
