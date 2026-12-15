"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, Clock3, PhoneCall, Users } from "lucide-react";

const tabs = [
  { title: "Input Keterlambatan", href: "/admin/bk", icon: Clock3 },
  { title: "Rekap Bulanan", href: "/admin/bk/rekap", icon: CalendarRange },
  { title: "Panggilan Orang Tua", href: "/admin/bk/panggilan", icon: PhoneCall },
  { title: "Data Siswa", href: "/admin/bk/siswa", icon: Users },
];

export default function BkTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu BK"
      className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 sm:flex sm:flex-wrap print:hidden"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.href === "/admin/bk" ? pathname === tab.href : pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all sm:justify-start sm:px-4 ${
              active
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon size={16} className={`shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
            <span className="truncate">{tab.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
