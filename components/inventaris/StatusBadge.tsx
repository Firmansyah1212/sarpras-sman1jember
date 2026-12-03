import { statusStok, type Barang } from "@/lib/inventaris-config";

const styles = {
  habis: "border-rose-200 bg-rose-50 text-rose-700",
  menipis: "border-amber-200 bg-amber-50 text-amber-700",
  aman: "border-emerald-200 bg-emerald-50 text-emerald-700",
} as const;

const labels = { habis: "Habis", menipis: "Menipis", aman: "Aman" } as const;

export default function StatusBadge({ barang }: { barang: Pick<Barang, "stok" | "stok_minimum"> }) {
  const status = statusStok(barang);
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
