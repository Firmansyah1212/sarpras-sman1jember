import Link from "next/link";
import type { ReactNode } from "react";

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
  dot: string; // kelas warna titik, mis. "bg-amber-500"
  href?: string;
  highlight?: boolean; // angka diberi warna peringatan
}

// Satu baris angka ringkas, sama seperti StatStrip di dashboard
export function BkStatStrip({ items, className = "" }: { items: StatItem[]; className?: string }) {
  const cols = items.length >= 5 ? "lg:grid-cols-5" : items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <div className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 ${cols} ${className}`}>
      {items.map((s, i) => {
        const isi = (
          <>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              {s.label}
            </p>
            <p
              className={`mt-3 font-display text-3xl font-semibold tabular-nums tracking-tight ${
                s.highlight ? "text-amber-600" : "text-slate-900"
              }`}
            >
              {typeof s.value === "number" ? s.value.toLocaleString("id-ID") : s.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{s.note}</p>
          </>
        );
        const kelas = `block bg-white p-5 sm:p-6 ${i === items.length - 1 && items.length % 2 === 1 ? "col-span-2 lg:col-span-1" : ""}`;
        return s.href ? (
          <Link key={s.label} href={s.href} className={`${kelas} transition hover:bg-slate-50`}>
            {isi}
          </Link>
        ) : (
          <div key={s.label} className={kelas}>
            {isi}
          </div>
        );
      })}
    </div>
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
