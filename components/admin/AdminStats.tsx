interface Props {
  total: number;
  menunggu: number;
  disetujui: number;
  ditolak: number;
}

// Satu baris angka yang tenang. Warna hanya dipakai untuk arti status.
export default function AdminStats({ total, menunggu, disetujui, ditolak }: Props) {
  const cells = [
    { label: "Total pengajuan", value: total, dot: "bg-slate-400", hint: "Seluruh data" },
    { label: "Menunggu", value: menunggu, dot: "bg-amber-500", hint: menunggu > 0 ? "Perlu keputusan" : "Semua sudah diproses", alert: menunggu > 0 },
    { label: "Disetujui", value: disetujui, dot: "bg-emerald-500", hint: "Masuk jadwal" },
    { label: "Ditolak", value: ditolak, dot: "bg-rose-500", hint: "Tidak disetujui" },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-slate-200/70 bg-slate-200/70 shadow-sm lg:grid-cols-4">
      {cells.map((c) => (
        <div key={c.label} className="bg-white p-5 sm:p-6">
          <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className={`h-2 w-2 rounded-full ${c.dot}`} />
            {c.label}
          </p>
          <p className={`mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight ${c.alert ? "text-amber-600" : "text-slate-900"}`}>
            {c.value.toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs text-slate-400">{c.hint}</p>
        </div>
      ))}
    </div>
  );
}
