"use client";

import { ReactNode, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import type { Pengaturan } from "@/lib/pengaturan-config";

interface Props {
  children: ReactNode;
  pengaturan: Pengaturan;
  isAdmin: boolean;
}

export default function AppLayout({ children, pengaturan, isAdmin }: Props) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:flex">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        pengaturan={pengaturan}
        isAdmin={isAdmin}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setIsSidebarOpen((value) => !value)} pengaturan={pengaturan} />
        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
        <footer className="px-6 pb-6 text-center text-[11px] uppercase tracking-wide text-slate-400">
          SISTEM INFORMASI SARANA DAN PRASARANA · {pengaturan.nama_sekolah}
        </footer>
      </div>
    </div>
  );
}
