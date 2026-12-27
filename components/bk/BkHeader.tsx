import { Sparkles } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import BkTabs from "./BkTabs";

// Kepala halaman panel BK: kartu hero bergaya dashboard + tab segmented
export default function BkHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-4 print:hidden">
      <section className="relative overflow-hidden rounded-3xl border border-white bg-white/75 shadow-[0_20px_50px_-30px_rgba(11,27,77,.4)] backdrop-blur-md">
        {/* latar: kisi halus yang memudar + cahaya biru lembut */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur">
              <Sparkles size={13} className="text-blue-600" />
              Bimbingan Konseling
            </span>
            <h1 className="mt-4 pb-1 text-3xl font-bold leading-[1.2] tracking-tight text-slate-900 sm:text-4xl">
              {title}
            </h1>
            {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{subtitle}</p>}
          </div>
          <div className="shrink-0">
            <LogoutButton />
          </div>
        </div>
      </section>

      <BkTabs />
    </div>
  );
}
