import { Boxes } from "lucide-react";
import InventarisTabs from "./InventarisTabs";

export default function InventarisHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
          <Boxes size={20} />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Inventaris</p>
          <h1 className="text-lg font-bold tracking-tight text-[#14213d]">{title}</h1>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>
      <InventarisTabs />
    </div>
  );
}
