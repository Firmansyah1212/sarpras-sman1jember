"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Printer, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { barangPath } from "@/lib/opname-config";
import type { Barang } from "@/lib/inventaris-config";
import { isLocalBase, useBaseUrl } from "./useBaseUrl";
import LocalWarning from "./LocalWarning";

export default function BarangQrModal({ barang, onClose }: { barang: Barang; onClose: () => void }) {
  const base = useBaseUrl();
  const [copied, setCopied] = useState(false);
  const url = base ? `${base}${barangPath(barang.id)}` : "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* abaikan */
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`QR ${barang.nama}`}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-t-3xl bg-white p-6 text-center shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-start justify-between text-left">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[#14213d]">{barang.nama}</h2>
            <p className={`mt-0.5 text-xs text-slate-500 ${barang.kode ? "font-mono" : ""}`}>{barang.kode || "Tanpa kode"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <div className="mx-auto inline-flex rounded-2xl border border-slate-200 bg-white p-4">
          {url ? <QRCodeSVG value={url} size={200} level="M" marginSize={0} /> : <div className="h-[200px] w-[200px] animate-pulse rounded bg-slate-100" />}
        </div>

        {isLocalBase(base) && (
          <div className="mt-4 text-left">
            <LocalWarning />
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            {copied ? "Tersalin" : "Salin tautan"}
          </button>
          <Link href={`/admin/inventaris/label?ids=${barang.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
            <Printer size={15} /> Cetak label
          </Link>
        </div>
      </div>
    </div>
  );
}
