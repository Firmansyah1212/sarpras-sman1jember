import KartuStat, { type ItemKartuStat } from "@/components/ui/KartuStat";

// Deretan kartu angka ringkas. Warna hanya dipakai untuk arti: kuning menunggu, hijau disetujui, merah ditolak.
export default function StatStrip({
  total,
  menunggu,
  disetujui,
  ditolak,
  jadwalAktif,
}: {
  total: number;
  menunggu: number;
  disetujui: number;
  ditolak: number;
  jadwalAktif: number;
}) {
  const persen = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const items: ItemKartuStat[] = [
    { label: "Total pengajuan", nilai: total, catatan: "Seluruh pengajuan", ikon: "total", utama: true },
    { label: "Menunggu", nilai: menunggu, catatan: "Belum diputuskan", ikon: "menunggu", nada: "amber", persen: persen(menunggu) },
    { label: "Disetujui", nilai: disetujui, catatan: "Telah disetujui", ikon: "disetujui", nada: "emerald", persen: persen(disetujui) },
    { label: "Ditolak", nilai: ditolak, catatan: "Tidak disetujui", ikon: "ditolak", nada: "rose", persen: persen(ditolak) },
    { label: "Jadwal aktif", nilai: jadwalAktif, catatan: "Hari ini dan seterusnya", ikon: "jadwal", nada: "sky" },
  ];
  return <KartuStat items={items} />;
}
