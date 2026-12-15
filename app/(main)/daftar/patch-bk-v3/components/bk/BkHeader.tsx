import { Sparkles } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import BkTabs from "./BkTabs";

// Kepala halaman panel BK: kartu hero bergaya dashboard + tab segmented
export default function BkHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="space-y-4 print:hidden">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white">
        {/* latar: kisi halus yang memudar + cahaya biru lembut */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,.05)_1px,transparent_1px)] bg-[size:44px_44px] [-webkit-mask-image:radial-gradient(ellipse_70%_100%_at_100%_0%,black,transparent_70%)] [mask-image:radial-gradient(ellipse_70%_100%_at_100%_0%,black,transparent_70%)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-indigo-300/15 blur-3xl" />

        <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur">
              <Sparkles size={13} className="text-blue-600" />
              Bimbingan Konseling
            </span>
            <h1 className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text pb-1 text-3xl font-semibold leading-[1.25] tracking-tight text-transparent sm:text-4xl">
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
