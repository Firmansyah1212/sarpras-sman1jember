// Satu baris angka ringkas. Warna hanya dipakai untuk arti: kuning menunggu, hijau disetujui, merah ditolak.
interface Stat {
  label: string;
  value: number;
  dot: string;
  note: string;
}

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
  const stats: Stat[] = [
    { label: "Total pengajuan", value: total, dot: "bg-slate-400", note: "Seluruh pengajuan" },
    { label: "Menunggu", value: menunggu, dot: "bg-amber-500", note: "Belum diputuskan" },
    { label: "Disetujui", value: disetujui, dot: "bg-emerald-500", note: "Telah disetujui" },
    { label: "Ditolak", value: ditolak, dot: "bg-rose-500", note: "Tidak disetujui" },
    { label: "Jadwal aktif", value: jadwalAktif, dot: "bg-blue-500", note: "Hari ini dan seterusnya" },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 lg:grid-cols-5">
      {stats.map((s, i) => (
        <div key={s.label} className={`bg-white p-5 sm:p-6 ${i === stats.length - 1 ? "col-span-2 lg:col-span-1" : ""}`}>
          <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className={`h-2 w-2 rounded-full ${s.dot}`} />
            {s.label}
          </p>
          <p className="mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight text-slate-900">
            {s.value.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-400">{s.note}</p>
        </div>
      ))}
    </div>
  );
}
