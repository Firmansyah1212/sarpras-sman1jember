import { STATUS_LABEL, type StatusKurasi } from "@/lib/kurasi-config";

const styles: Record<StatusKurasi, string> = {
  baru: "border-blue-200 bg-blue-50 text-blue-700",
  diproses: "border-amber-200 bg-amber-50 text-amber-700",
  diterima: "border-emerald-200 bg-emerald-50 text-emerald-700",
  ditolak: "border-rose-200 bg-rose-50 text-rose-700",
};

export default function KurasiStatusBadge({ status }: { status: StatusKurasi }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[status] ?? styles.baru}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
