"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, Clock3, GraduationCap, PhoneCall, Users } from "lucide-react";

const tabs = [
  { title: "Input", pendek: "Input", href: "/admin/bk", icon: Clock3 },
  { title: "Rekap Bulanan", pendek: "Rekap", href: "/admin/bk/rekap", icon: CalendarRange },
  { title: "Panggilan Orang Tua", pendek: "Panggilan", href: "/admin/bk/panggilan", icon: PhoneCall },
  { title: "Data Siswa", pendek: "Siswa", href: "/admin/bk/siswa", icon: Users },
  { title: "Penjurusan", pendek: "Jurusan", href: "/admin/bk/jurusan", icon: GraduationCap },
];

// Segmented control ala iOS: pil abu-abu, tab aktif putih dengan bayangan halus
export default function BkTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu BK"
      className="grid grid-cols-5 gap-1 rounded-2xl bg-slate-200/60 p-1 sm:inline-flex print:hidden"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.href === "/admin/bk" ? pathname === tab.href : pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-2 py-2.5 text-[13px] sm:px-4 font-semibold transition-all ${
              active ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,.12)]" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Icon size={15} className={`hidden sm:block ${active ? "text-blue-600" : "text-slate-400"}`} />
            <span className="sm:hidden">{tab.pendek}</span>
            <span className="hidden sm:inline">{tab.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
