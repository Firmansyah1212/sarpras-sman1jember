const config: Record<string, { label: string; cls: string; dot: string }> = {
  disetujui: { label: "Disetujui", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  ditolak: { label: "Ditolak", cls: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  menunggu: { label: "Menunggu", cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
};

export default function StatusPill({ status }: { status: string }) {
  const c = config[status] ?? config.menunggu;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${c.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
