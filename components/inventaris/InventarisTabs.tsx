"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, ClipboardCheck, ClipboardList, PackageMinus, PackagePlus, QrCode } from "lucide-react";

const tabs = [
  { title: "Data Barang", href: "/admin/inventaris", icon: Boxes },
  { title: "Barang Masuk", href: "/admin/inventaris/masuk", icon: PackagePlus },
  { title: "Barang Keluar", href: "/admin/inventaris/keluar", icon: PackageMinus },
  { title: "Stok Habis Pakai", href: "/admin/inventaris/habis-pakai", icon: ClipboardList },
  { title: "Stock Opname", href: "/admin/inventaris/opname", icon: ClipboardCheck },
  { title: "Label QR", href: "/admin/inventaris/label", icon: QrCode },
];

export default function InventarisTabs() {
  const pathname = usePathname();

  return (
    // HP: kotak 2x2 supaya keempat tab langsung terlihat. Layar sedang ke atas: satu baris.
    <nav
      aria-label="Menu inventaris"
      className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 sm:flex sm:flex-wrap"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        // Data Barang juga aktif di halaman detail barang; tab lain aktif untuk halaman di bawahnya
        const active =
          tab.href === "/admin/inventaris"
            ? pathname === tab.href || pathname.startsWith("/admin/inventaris/barang")
            : pathname === tab.href || pathname.startsWith(tab.href + "/");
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
