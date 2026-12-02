import { ReactNode } from "react";
import { cardThemes, type CardTheme } from "./cardThemes";

interface Props {
  theme: CardTheme;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}

// Kartu besar untuk bagian "Kondisi peminjaman"
export default function InfoCard({ theme, title, icon, children }: Props) {
  const t = cardThemes[theme];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br via-white to-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,.08)] sm:p-6 ${t.card}`}
    >
      <span className={`absolute inset-x-6 top-0 h-[3px] rounded-b-full ${t.bar}`} />
      <span
        className={`pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full transition-transform duration-300 group-hover:scale-125 ${t.glow}`}
      />

      <div className="relative">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <span className={`rounded-xl p-2.5 transition-transform group-hover:scale-110 group-hover:-rotate-3 ${t.icon}`}>
            {icon}
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
