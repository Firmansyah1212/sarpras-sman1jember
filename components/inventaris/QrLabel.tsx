"use client";

import { QRCodeSVG } from "qrcode.react";
import { barangPath } from "@/lib/opname-config";
import type { Barang } from "@/lib/inventaris-config";

interface Props {
  barang: Pick<Barang, "id" | "nama" | "kode" | "lokasi">;
  baseUrl: string;
  sekolah?: string;
}

// Satu label siap cetak: QR di kiri, keterangan barang di kanan
export default function QrLabel({ barang, baseUrl, sekolah }: Props) {
  return (
    <div className="flex h-full items-center gap-3 rounded-lg border border-dashed border-slate-400 bg-white p-3 text-slate-900 [break-inside:avoid]">
      <div className="shrink-0">
        {baseUrl ? (
          <QRCodeSVG value={`${baseUrl}${barangPath(barang.id)}`} size={92} level="M" marginSize={0} />
        ) : (
          <div className="h-[92px] w-[92px] animate-pulse rounded bg-slate-100" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {sekolah && <p className="truncate text-[8px] font-semibold uppercase tracking-wide text-slate-500">{sekolah}</p>}
        <p className="line-clamp-3 text-[13px] font-bold leading-tight">{barang.nama}</p>
        {barang.kode && <p className="mt-1 font-mono text-[11px] font-semibold tracking-wide text-slate-700">{barang.kode}</p>}
        {barang.lokasi && <p className="mt-0.5 truncate text-[10px] text-slate-500">{barang.lokasi}</p>}
      </div>
    </div>
  );
}
