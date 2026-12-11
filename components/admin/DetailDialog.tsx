"use client";

import { ExternalLink, FileText } from "lucide-react";
import { shortLabel } from "@/lib/kalender";
import Modal from "./Modal";
import StatusPill from "./StatusPill";

interface Props {
  open: boolean;
  onClose: () => void;
  data: any | null;
}

const tgl = (v: string) => {
  try {
    return shortLabel(String(v).slice(0, 10));
  } catch {
    return String(v ?? "-");
  }
};

export default function DetailDialog({ open, onClose, data }: Props) {
  if (!open || !data) return null;

  const rows: [string, string][] = [
    ["Nama pemohon", data.nama],
    ["Asal pemohon", data.kelas],
    ["Tempat", data.ruangan],
    ["Tanggal", tgl(data.tanggal)],
    ["Waktu", `${data.jam_mulai?.slice(0, 5) ?? "-"} – ${data.jam_selesai?.slice(0, 5) ?? "-"}`],
  ];

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="Informasi pengajuan"
      title="Detail peminjaman"
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-slate-400">ID {String(data.id).slice(0, 8)}</p>
          <button type="button" onClick={onClose} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700">
            Selesai
          </button>
        </div>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-slate-500">Status</span>
        <StatusPill status={data.status} />
      </div>

      <dl className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-6 px-4 py-3">
            <dt className="shrink-0 text-sm text-slate-500">{label}</dt>
            <dd className="min-w-0 break-words text-right text-sm font-medium text-slate-900">{value || "—"}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5">
        <p className="text-xs font-medium text-slate-500">Keperluan</p>
        <p className="mt-2 rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          {data.keperluan || "Tidak ada keterangan."}
        </p>
      </div>

      {data.status === "ditolak" && data.alasan_penolakan && (
        <div className="mt-5">
          <p className="text-xs font-medium text-rose-600">Alasan penolakan</p>
          <p className="mt-2 rounded-2xl bg-rose-50 p-4 text-sm leading-relaxed text-rose-800">{data.alasan_penolakan}</p>
        </div>
      )}

      {data.file_url && (
        <a
          href={data.file_url}
          target="_blank"
          rel="noreferrer"
          className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 p-4 transition hover:border-blue-200 hover:bg-blue-50/50"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-slate-800">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
              <FileText size={17} />
            </span>
            Proposal (PDF)
          </span>
          <ExternalLink size={15} className="text-slate-400" />
        </a>
      )}
    </Modal>
  );
}
