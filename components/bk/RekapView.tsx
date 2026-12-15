"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Download, Printer } from "lucide-react";
import {
  formatTanggal,
  geserBulan,
  labelBulan,
  labelSemester,
  ringkasStatus,
} from "@/lib/bk-config";
import type { RekapBulan } from "@/lib/bk";
import StatusChip from "./StatusChip";

function csvCell(v: string | number) {
  const s = String(v);
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function RekapView({ rekap }: { rekap: RekapBulan }) {
  const router = useRouter();
  const { ym } = rekap;

  const unduhCsv = () => {
    const detail = rekap.perSiswa.flatMap((s) => s.kejadian.map((k) => ({ s, k })));
    detail.sort((a, b) => a.k.tanggal.localeCompare(b.k.tanggal) || a.k.jam_datang.localeCompare(b.k.jam_datang));

    const baris: (string | number)[][] = [["Tanggal", "Jam datang", "NIS", "Nama", "Kelas", "Alasan"]];
    for (const { s, k } of detail) {
      baris.push([formatTanggal(k.tanggal), k.jam_datang, s.nis, s.nama, s.kelas, k.alasan]);
    }
    // BOM agar Excel membaca UTF-8 (huruf dan tanda baca) dengan benar
    const isi = "﻿" + baris.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-keterlambatan-${ym}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Pemilih bulan */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/bk/rekap?bulan=${geserBulan(ym, -1)}`}
            aria-label="Bulan sebelumnya"
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <ChevronLeft size={16} />
          </Link>
          <input
            type="month"
            value={ym}
            onChange={(e) => e.target.value && router.push(`/admin/bk/rekap?bulan=${e.target.value}`)}
            aria-label="Pilih bulan"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
          <Link
            href={`/admin/bk/rekap?bulan=${geserBulan(ym, 1)}`}
            aria-label="Bulan berikutnya"
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={unduhCsv}
            disabled={rekap.totalKejadian === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={15} /> Unduh CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer size={15} /> Cetak
          </button>
        </div>
      </div>

      <div className="hidden print:block">
        <h2 className="text-lg font-bold">Rekap Keterlambatan Siswa — {labelBulan(ym)}</h2>
      </div>

      {/* Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-xs text-slate-500">Total keterlambatan</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-[#14213d]">{rekap.totalKejadian}</p>
          <p className="mt-1 text-[11px] text-slate-400">{labelBulan(ym)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-xs text-slate-500">Siswa terlambat</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-[#14213d]">{rekap.totalSiswa}</p>
          <p className="mt-1 text-[11px] text-slate-400">siswa berbeda</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-xs text-slate-500">Semester</p>
          <p className="mt-1 text-xl font-bold tracking-tight text-[#14213d]">{labelSemester(rekap.semester)}</p>
          <p className="mt-1 text-[11px] text-slate-400">dasar hitungan 3x3</p>
        </div>
      </div>

      {rekap.totalKejadian === 0 ? (
        <p className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500">
          Tidak ada catatan keterlambatan pada {labelBulan(ym)}.
        </p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          {/* Per kelas */}
          <section className="h-fit rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-bold text-[#14213d]">Per kelas</h2>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="pb-2 font-semibold">Kelas</th>
                  <th className="pb-2 text-right font-semibold">Siswa</th>
                  <th className="pb-2 text-right font-semibold">Kejadian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rekap.perKelas.map((k) => (
                  <tr key={k.kelas}>
                    <td className="py-2 font-medium text-slate-800">{k.kelas}</td>
                    <td className="py-2 text-right text-slate-600">{k.siswa}</td>
                    <td className="py-2 text-right font-semibold text-slate-800">{k.kejadian}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Per siswa */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-bold text-[#14213d]">Per siswa</h2>
            <p className="mt-0.5 text-xs text-slate-500 print:hidden">Ketuk nama untuk melihat tanggal, jam, dan alasan.</p>
            <ul className="mt-3 divide-y divide-slate-100">
              {rekap.perSiswa.map((s) => {
                const r = ringkasStatus(s.status);
                return (
                  <li key={s.siswa_id}>
                    <details className="group py-3 print:open">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-slate-800">{s.nama}</span>
                          <span className="mt-0.5 block text-[11px] text-slate-500">
                            {s.kelas} · NIS {s.nis}
                          </span>
                          <span className="mt-1.5 block">
                            <StatusChip teks={r.teks} nada={r.nada} />
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-lg font-bold leading-none text-[#14213d]">{s.bulanIni}x</span>
                          <span className="text-[10px] text-slate-400">bulan ini</span>
                        </span>
                      </summary>
                      <ul className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3">
                        {s.kejadian.map((k) => (
                          <li key={k.id} className="text-xs text-slate-600">
                            <span className="font-semibold text-slate-800">
                              {formatTanggal(k.tanggal)} · {k.jam_datang}
                            </span>{" "}
                            — {k.alasan}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
