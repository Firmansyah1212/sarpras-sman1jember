import { Medal } from "lucide-react";
import { labelBidang, labelCapaian, labelTingkat, nadaCapaian, type NadaCapaian } from "@/lib/prestasi-config";

const dasar = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold";

export function LencanaBidang({ bidang }: { bidang: string }) {
  const akademik = bidang === "akademik";
  return (
    <span className={`${dasar} ${akademik ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${akademik ? "bg-blue-500" : "bg-violet-500"}`} />
      {labelBidang(bidang)}
    </span>
  );
}

export function LencanaTingkat({ tingkat }: { tingkat: string }) {
  return <span className={`${dasar} bg-slate-100 text-slate-600`}>{labelTingkat(tingkat)}</span>;
}

const NADA: Record<NadaCapaian, string> = {
  emas: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  perak: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
  perunggu: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200",
  harapan: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
  lain: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
};

export function LencanaCapaian({ capaian }: { capaian: string }) {
  return (
    <span className={`${dasar} ${NADA[nadaCapaian(capaian)]}`}>
      <Medal size={12} />
      {labelCapaian(capaian)}
    </span>
  );
}
