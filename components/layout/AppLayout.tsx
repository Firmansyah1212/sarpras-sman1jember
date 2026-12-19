"use client";

import { ReactNode } from "react";
import Navbar from "./Navbar";
import type { Pengaturan } from "@/lib/pengaturan-config";

interface Props {
  children: ReactNode;
  pengaturan: Pengaturan;
  isAdmin: boolean;
  isBk?: boolean;
  isPrestasi?: boolean;
  sudahLogin?: boolean;
  panelHref?: string;
}

export default function AppLayout({ children, pengaturan, isAdmin, isBk = false, isPrestasi = false, sudahLogin = false, panelHref = "/admin" }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fb]">
      <Navbar pengaturan={pengaturan} isAdmin={isAdmin} isBk={isBk} isPrestasi={isPrestasi} sudahLogin={sudahLogin} panelHref={panelHref} />
      <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:p-0">
        <div className="mx-auto w-full max-w-[1440px]">{children}</div>
      </main>
      <footer className="px-6 pb-6 text-center print:hidden text-[11px] uppercase tracking-wide text-slate-400">
        SISTEM INFORMASI {pengaturan.nama_sekolah}
      </footer>
    </div>
  );
}
