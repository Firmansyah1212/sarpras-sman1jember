import type { ReactNode } from "react";
import KartuStat from "@/components/ui/KartuStat";
import { nadaDariKelas } from "@/components/ui/stat-util";

// Potongan tampilan bersama untuk panel BK (gaya mengikuti dashboard).

// Penomoran daftar: bulat kecil abu-abu dengan angka rata
export function NoBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-slate-100 px-1.5 text-[11px] font-semibold tabular-nums text-slate-500">
      {n}
    </span>
  );
}

// Kartu berjudul. Judul di kiri, aksi (opsional) di kanan.
export function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export interface StatItem {
  label: string;
  value: number | string;
  note: string;
  dot: string; // kelas warna lama, mis. "bg-amber-500": dipakai untuk menentukan warna kartu
  href?: string;
  highlight?: boolean; // angka diberi warna peringatan
}

// Deretan kartu angka, sama seperti di dashboard
export function BkStatStrip({ items, className = "" }: { items: StatItem[]; className?: string }) {
  return (
    <KartuStat
      className={className}
      items={items.map((s) => ({
        label: s.label,
        nilai: s.value,
        catatan: s.note,
        nada: nadaDariKelas(s.dot),
        href: s.href,
        sorot: s.highlight,
      }))}
    />
  );
}

// Kelas bersama untuk kolom isian
export const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";
export const labelClass = "text-xs font-semibold text-slate-600";
export const tombolUtama =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none";
export const tombolSekunder =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50";
