"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, ClipboardList, PackageMinus, PackagePlus } from "lucide-react";

const tabs = [
  { title: "Data Barang", href: "/admin/inventaris", icon: Boxes },
  { title: "Barang Masuk", href: "/admin/inventaris/masuk", icon: PackagePlus },
  { title: "Barang Keluar", href: "/admin/inventaris/keluar", icon: PackageMinus },
  { title: "Stok Habis Pakai", href: "/admin/inventaris/habis-pakai", icon: ClipboardList },
];

export default function InventarisTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu inventaris"
      className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-all ${
              active
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon size={16} className={active ? "text-white" : "text-slate-400"} />
            {tab.title}
          </Link>
        );
      })}
    </nav>
  );
}
