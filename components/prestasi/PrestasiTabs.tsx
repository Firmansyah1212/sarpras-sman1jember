"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FileUp, ListChecks, PlusCircle } from "lucide-react";

const tabs = [
  { title: "Input", href: "/admin/prestasi", icon: PlusCircle },
  { title: "Daftar", href: "/admin/prestasi/daftar", icon: ListChecks },
  { title: "Rekap", href: "/admin/prestasi/rekap", icon: BarChart3 },
  { title: "Impor", href: "/admin/prestasi/impor", icon: FileUp },
];

// Segmented control ala iOS, sama seperti panel BK
export default function PrestasiTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Menu Prestasi" className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-200/60 p-1 sm:inline-flex print:hidden">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.href === "/admin/prestasi" ? pathname === tab.href || pathname.startsWith("/admin/prestasi/ubah") : pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-2 py-2.5 text-[13px] font-semibold transition-all sm:px-5 ${
              active ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,.12)]" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Icon size={15} className={`hidden sm:block ${active ? "text-blue-600" : "text-slate-400"}`} />
            {tab.title}
          </Link>
        );
      })}
    </nav>
  );
}
