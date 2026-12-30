"use client";

import { useState } from "react";

// Nomor surat diisi manual oleh guru BK di layar; saat dicetak tampil sebagai teks biasa.
// Dibiarkan kosong -> tercetak titik-titik supaya bisa ditulis tangan.
export default function NomorSurat({ label }: { label: string }) {
  const [nomor, setNomor] = useState("");
  const tampil = nomor.trim() || "..............................";

  return (
    <p className="mt-1 text-[10.5pt]">
      {label} · Nomor:{" "}
      <input
        type="text"
        value={nomor}
        onChange={(e) => setNomor(e.target.value)}
        placeholder="isi nomor surat (opsional)"
        aria-label="Nomor surat"
        maxLength={60}
        className="inline-block w-64 rounded-md border border-dashed border-slate-300 bg-amber-50 px-2 py-0.5 text-center text-[10.5pt] print:hidden"
      />
      <span className="hidden print:inline">{tampil}</span>
    </p>
  );
}
