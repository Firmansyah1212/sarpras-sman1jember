"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { barangPath } from "@/lib/opname-config";
import { isLocalBase, useBaseUrl } from "./useBaseUrl";
import LocalWarning from "./LocalWarning";

export default function BarangQrCard({ id, nama }: { id: string; nama: string }) {
  const base = useBaseUrl();
  const url = base ? `${base}${barangPath(id)}` : "";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center">
      <p className="text-xs font-semibold text-slate-600">QR barang</p>
      <div className="mx-auto mt-3 inline-flex rounded-2xl border border-slate-200 bg-white p-3">
        {url ? (
          <QRCodeSVG value={url} size={150} level="M" marginSize={0} title={`QR ${nama}`} />
        ) : (
          <div className="h-[150px] w-[150px] animate-pulse rounded bg-slate-100" />
        )}
      </div>
      {isLocalBase(base) && (
        <div className="mt-3 text-left">
          <LocalWarning />
        </div>
      )}
      <Link
        href={`/admin/inventaris/label?ids=${id}`}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        <Printer size={15} /> Cetak label
      </Link>
    </div>
  );
}
