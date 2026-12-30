"use client";

import Select from "@/components/ui/Select";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Download, Search } from "lucide-react";
import { STATUS_KURASI, STATUS_LABEL, fmtDate, type StatusKurasi } from "@/lib/kurasi-config";
import type { KurasiListItem } from "@/lib/kurasi";
import KurasiStatusBadge from "./KurasiStatusBadge";

const csvColumns: { key: keyof KurasiListItem; label: string }[] = [
  { key: "created_at", label: "Tanggal Pengajuan" },
  { key: "status", label: "Status" },
  { key: "nama_lengkap", label: "Nama Lengkap" },
  { key: "kelas_tingkat", label: "Kelas" },
  { key: "jurusan", label: "Jurusan/Rombel" },
  { key: "nisn", label: "NISN" },
  { key: "nis", label: "NIS" },
  { key: "no_hp", label: "No HP" },
  { key: "email", label: "Email" },
  { key: "jenis_prestasi", label: "Jenis Prestasi" },
  { key: "capaian_prestasi", label: "Capaian" },
  { key: "semester", label: "Semester" },
  { key: "nama_ajang", label: "Nama Ajang" },
  { key: "nama_cabang", label: "Cabang" },
  { key: "bidang_lomba", label: "Bidang Lomba" },
  { key: "tingkat_lomba", label: "Tingkat" },
  { key: "kepesertaan", label: "Kepesertaan" },
  { key: "nama_penyelenggara", label: "Penyelenggara" },
  { key: "tanggal_mulai", label: "Tanggal Mulai" },
  { key: "tanggal_selesai", label: "Tanggal Selesai" },
];

function csvEscape(v: unknown) {
  const s = String(v ?? "");
  // cegah rumus Excel dari isian yang diawali = + - @
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function KurasiAdminList({ items }: { items: KurasiListItem[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"semua" | StatusKurasi>("semua");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (status !== "semua" && i.status !== status) return false;
      if (!q) return true;
      return (
        i.nama_lengkap.toLowerCase().includes(q) ||
        i.nama_ajang.toLowerCase().includes(q) ||
        i.nama_cabang.toLowerCase().includes(q) ||
        i.nisn.includes(q) ||
        i.jurusan.toLowerCase().includes(q)
      );
    });
  }, [items, search, status]);

  const exportCsv = () => {
    const header = csvColumns.map((c) => csvEscape(c.label)).join(",");
    const rows = filtered.map((i) =>
      csvColumns
        .map((c) => {
          const v = i[c.key];
          if (c.key === "created_at") return csvEscape(String(v).slice(0, 10));
          if (c.key === "status") return csvEscape(STATUS_LABEL[i.status]);
          return csvEscape(v);
        })
        .join(",")
    );
    const blob = new Blob(["\uFEFF" + [header, ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kurasi-prestasi.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, NISN, ajang, atau jurusan..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value as "semua" | StatusKurasi)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        >
          <option value="semua">Semua status</option>
          {STATUS_KURASI.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
        >
          <Download size={16} /> Ekspor CSV
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {items.length === 0 ? "Belum ada pengajuan kurasi." : "Tidak ada pengajuan yang cocok."}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          {filtered.map((i) => (
            <li key={i.id}>
              <Link href={`/admin/kurasi/${i.id}`} className="group flex items-center gap-4 p-4 transition hover:bg-slate-50/70">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-800">{i.nama_lengkap}</p>
                    <span className="text-xs text-slate-400">
                      Kelas {i.kelas_tingkat} {i.jurusan}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {i.capaian_prestasi} · {i.nama_ajang} ({i.nama_cabang})
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {i.tingkat_lomba} · {i.jenis_prestasi} · dikirim {fmtDate(i.created_at)}
                  </p>
                </div>
                <KurasiStatusBadge status={i.status} />
                <ChevronRight size={18} className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-slate-400">
        Menampilkan {filtered.length} dari {items.length} pengajuan.
      </p>
    </div>
  );
}
