"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, FilePlus2, ShieldCheck, X, ArrowUpRight } from "lucide-react";

const menus = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Ajukan Peminjaman", href: "/pinjam", icon: FilePlus2 },
  { title: "Daftar Peminjaman", href: "/daftar", icon: CalendarDays },
  { title: "Panel Admin", href: "/admin", icon: ShieldCheck },
];

interface SidebarProps { isOpen: boolean; onClose: () => void; }

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  return (
    <>
      {isOpen && <button aria-label="Tutup navigasi" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[278px] flex-col bg-[#111d35] text-white shadow-2xl shadow-slate-950/10 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[92px] items-center justify-between border-b border-white/10 px-6">
          <Link href="/" onClick={onClose} className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500 text-sm font-black tracking-tight shadow-lg shadow-blue-950/30">SP</div>
            <div>
              <p className="text-[15px] font-bold tracking-tight">SI-SARPRAS</p>
              <p className="mt-1 text-[10px] font-semibold tracking-[.16em] text-slate-400">SMASA · JEMBER</p>
            </div>
          </Link>
          <button onClick={onClose} aria-label="Tutup sidebar" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"><X size={19} /></button>
        </div>

        <div className="px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Menu utama</p>
          <nav className="space-y-1.5">
            {menus.map((menu) => {
              const Icon = menu.icon;
              const active = menu.href === "/" ? pathname === "/" : pathname === menu.href || pathname.startsWith(menu.href + "/");
              return (
                <Link key={menu.href} href={menu.href} onClick={onClose} className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all ${active ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30" : "text-slate-400 hover:bg-white/[.06] hover:text-white"}`}>
                  <Icon size={18} className={active ? "text-white" : "text-slate-500 group-hover:text-blue-300"} />
                  <span>{menu.title}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-white/10 bg-white/[.05] p-4">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300"><ShieldCheck size={16} /></div>
            <p className="text-xs font-bold text-white">Layanan Sarana Sekolah</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">Kelola pengajuan dan jadwal peminjaman dalam satu sistem.</p>
            <Link href="/daftar" onClick={onClose} className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-300 hover:text-blue-200">Lihat jadwal <ArrowUpRight size={13} /></Link>
          </div>
          <p className="mt-5 text-center text-[10px] font-medium tracking-wide text-slate-600">© {new Date().getFullYear()} SMA NEGERI 1 JEMBER</p>
        </div>
      </aside>
    </>
  );
}
