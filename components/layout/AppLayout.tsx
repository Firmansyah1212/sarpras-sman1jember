"use client";

import { ReactNode, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface Props { children: ReactNode; }

export default function AppLayout({ children }: Props) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:flex">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setIsSidebarOpen((value) => !value)} />
        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
        <footer className="px-6 pb-6 text-center text-[11px] tracking-wide text-slate-400">
          SISTEM INFORMASI SARANA DAN PRASARANA · SMA NEGERI 1 JEMBER
        </footer>
      </div>
    </div>
  );
}
