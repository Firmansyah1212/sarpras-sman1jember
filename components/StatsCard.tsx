import { ReactNode } from "react";
import { cardThemes, type CardTheme } from "./cardThemes";

interface Props {
  title: string;
  value: number | string;
  icon: ReactNode;
  theme?: CardTheme;
}

export default function StatsCard({ title, value, icon, theme = "blue" }: Props) {
  const t = cardThemes[theme];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br via-white to-white p-5 shadow-[0_5px_24px_rgba(16,24,40,.035)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,.08)] sm:p-6 ${t.card}`}
    >
      {/* garis aksen di atas */}
      <span className={`absolute inset-x-6 top-0 h-[3px] rounded-b-full ${t.bar}`} />
      {/* lingkaran dekoratif */}
      <span
        className={`pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full transition-transform duration-300 group-hover:scale-125 ${t.glow}`}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 sm:text-[13px]">{title}</p>
          <p className={`mt-3 font-display text-3xl font-bold tracking-tight sm:text-[34px] ${t.value}`}>{value}</p>
          <p className={`mt-2 text-[10px] font-medium ${t.label}`}>Data pengajuan</p>
        </div>
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 group-hover:-rotate-3 ${t.icon}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
