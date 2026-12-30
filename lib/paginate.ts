// Paginasi & pengurutan untuk tabel admin (tanpa React, mudah diuji).

export const PAGE_SIZE = 20;

export function totalPages(total: number, size = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / size));
}

export function clampPage(page: number, total: number, size = PAGE_SIZE): number {
  return Math.min(Math.max(1, Math.floor(page) || 1), totalPages(total, size));
}

// Rentang nomor data yang tampil, mis. {from: 21, to: 40}. Data kosong -> {0, 0}.
export function pageRange(page: number, total: number, size = PAGE_SIZE) {
  if (total <= 0) return { from: 0, to: 0 };
  const p = clampPage(page, total, size);
  return { from: (p - 1) * size + 1, to: Math.min(p * size, total) };
}

// Daftar tombol halaman dengan elipsis, mis. [1, '…', 4, 5, 6, '…', 20]
export function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const keep = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => keep.add(n));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => keep.add(n));

  const sorted = Array.from(keep)
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);

  const out: (number | "…")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0) {
      const gap = n - sorted[i - 1];
      if (gap === 2) out.push(n - 1); // hanya satu halaman terlewat: tampilkan saja
      else if (gap > 2) out.push("…");
    }
    out.push(n);
  });
  return out;
}

export type UrutPeminjaman = "prioritas" | "terbaru" | "terlama";

export const URUT_LABEL: Record<UrutPeminjaman, string> = {
  prioritas: "Perlu tindakan dulu",
  terbaru: "Tanggal terbaru",
  terlama: "Tanggal terlama",
};

type Urutan = { status: string; tanggal: string; jam_mulai?: string | null };

const kunci = (x: Urutan) => `${String(x.tanggal).slice(0, 10)} ${String(x.jam_mulai ?? "").slice(0, 5)}`;

// prioritas: yang masih menunggu persetujuan di atas (jadwal terdekat dulu), sisanya dari tanggal terbaru
export function urutkan<T extends Urutan>(items: T[], mode: UrutPeminjaman): T[] {
  const arr = [...items];
  if (mode === "terlama") return arr.sort((a, b) => kunci(a).localeCompare(kunci(b)));
  if (mode === "terbaru") return arr.sort((a, b) => kunci(b).localeCompare(kunci(a)));
  return arr.sort((a, b) => {
    const am = a.status === "menunggu";
    const bm = b.status === "menunggu";
    if (am !== bm) return am ? -1 : 1;
    return am ? kunci(a).localeCompare(kunci(b)) : kunci(b).localeCompare(kunci(a));
  });
}
