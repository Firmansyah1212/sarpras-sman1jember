"use client";

import { Printer } from "lucide-react";

export default function CetakButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
    >
      <Printer size={16} /> Cetak / simpan PDF
    </button>
  );
}
