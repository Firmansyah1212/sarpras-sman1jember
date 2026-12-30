import type { NadaStatus } from "@/lib/bk-config";

const gaya: Record<NadaStatus, string> = {
  aman: "border-emerald-200 bg-emerald-50 text-emerald-700",
  netral: "border-slate-200 bg-slate-50 text-slate-600",
  peringatan: "border-amber-200 bg-amber-50 text-amber-800",
  bahaya: "border-rose-200 bg-rose-50 text-rose-700",
};

export default function StatusChip({ teks, nada }: { teks: string; nada: NadaStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-snug ${gaya[nada]}`}>
      {teks}
    </span>
  );
}
