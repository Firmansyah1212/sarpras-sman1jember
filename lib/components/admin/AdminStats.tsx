import KartuStat, { type ItemKartuStat } from "@/components/ui/KartuStat";

interface Props {
  total: number;
  menunggu: number;
  disetujui: number;
  ditolak: number;
}

// Deretan kartu angka. Warna hanya dipakai untuk arti status.
export default function AdminStats({ total, menunggu, disetujui, ditolak }: Props) {
  const persen = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const items: ItemKartuStat[] = [
    { label: "Total pengajuan", nilai: total, catatan: "Seluruh data", ikon: "total", utama: true },
    {
      label: "Menunggu",
      nilai: menunggu,
      catatan: menunggu > 0 ? "Perlu keputusan" : "Semua sudah diproses",
      ikon: "menunggu",
      nada: "amber",
      persen: persen(menunggu),
      sorot: menunggu > 0,
    },
    { label: "Disetujui", nilai: disetujui, catatan: "Masuk jadwal", ikon: "disetujui", nada: "emerald", persen: persen(disetujui) },
    { label: "Ditolak", nilai: ditolak, catatan: "Tidak disetujui", ikon: "ditolak", nada: "rose", persen: persen(ditolak) },
  ];
  return <KartuStat items={items} />;
}
