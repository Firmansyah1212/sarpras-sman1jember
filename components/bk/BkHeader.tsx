import { Clock3 } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import BkTabs from "./BkTabs";

export default function BkHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between print:hidden">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Clock3 size={20} />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Bimbingan Konseling</p>
            <h1 className="text-lg font-bold tracking-tight text-[#14213d]">{title}</h1>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
        <LogoutButton />
      </div>
      <BkTabs />
    </div>
  );
}
