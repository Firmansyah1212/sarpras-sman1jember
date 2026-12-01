import { ReactNode } from "react";

interface Props { title: string; value: number | string; icon: ReactNode; color?: string; }

export default function StatsCard({ title, value, icon, color = "bg-blue-50 text-blue-600" }: Props) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_24px_rgba(16,24,40,.035)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,.08)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-slate-500 sm:text-[13px]">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#14213d] sm:text-[34px]">{value}</p>
          <p className="mt-2 text-[10px] font-medium text-slate-400">Data pengajuan</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${color} transition-transform group-hover:scale-105`}>{icon}</div>
      </div>
    </div>
  );
}
