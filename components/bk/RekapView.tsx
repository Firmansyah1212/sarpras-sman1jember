"use client";

import { Bulan } from "@/components/ui/PemilihWaktu";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarX2, ChevronDown, ChevronLeft, ChevronRight, Download, Printer } from "lucide-react";
import { formatTanggal, geserBulan, labelBulan, labelSemester, ringkasStatus } from "@/lib/bk-config";
import type { RekapBulan } from "@/lib/bk";
import StatusChip from "./StatusChip";
import { BkStatStrip, NoBadge, Panel, tombolSekunder } from "./ui";

function csvCell(v: string | number) {
  const s = String(v);
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function RekapView({ rekap }: { rekap: RekapBulan }) {
  const router = useRouter();
  const { ym } = rekap;
  const terbanyak = Math.max(1, ...rekap.perKelas.map((k) => k.kejadian));

  const unduhCsv = () => {
    const detail = rekap.perSiswa.flatMap((s) => s.kejadian.map((k) => ({ s, k })));
    detail.sort((a, b) => a.k.tanggal.localeCompare(b.k.tanggal) || a.k.jam_datang.localeCompare(b.k.jam_datang));

    const baris: (string | number)[][] = [["No", "Tanggal", "Jam datang", "NIS", "Nama", "Kelas", "Alasan"]];
    detail.forEach(({ s, k }, i) => baris.push([i + 1, formatTanggal(k.tanggal), k.jam_datang, s.nis, s.nama, s.kelas, k.alasan]));
    // BOM agar Excel membaca UTF-8 (huruf dan tanda baca) dengan benar
    const isi = "﻿" + baris.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rekap-keterlambatan-${ym}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navBtn =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900";

  return (
    <div className="space-y-6">
      {/* Pemilih bulan + aksi */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-2">
          <Link href={`/admin/bk/rekap?bulan=${geserBulan(ym, -1)}`} aria-label="Bulan sebelumnya" className={navBtn}>
            <ChevronLeft size={16} />
          </Link>
          <Bulan
            required
            value={ym}
            onChange={(e) => e.target.value && router.push(`/admin/bk/rekap?bulan=${e.target.value}`)}
            aria-label="Pilih bulan"
            className="h-11 w-auto rounded-xl border border-slate-200 bg-white px-4 py-0 text-sm font-semibold text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
          <Link href={`/admin/bk/rekap?bulan=${geserBulan(ym, 1)}`} aria-label="Bulan berikutnya" className={navBtn}>
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={unduhCsv} disabled={rekap.totalKejadian === 0} className={tombolSekunder}>
            <Download size={15} /> Unduh CSV
          </button>
          <button type="button" onClick={() => window.print()} className={tombolSekunder}>
            <Printer size={15} /> Cetak
          </button>
        </div>
      </div>

      <div className="hidden print:block">
        <h2 className="text-lg font-bold">Rekap Keterlambatan Siswa — {labelBulan(ym)}</h2>
      </div>

      <BkStatStrip
        items={[
          { label: "Total keterlambatan", value: rekap.totalKejadian, note: labelBulan(ym), dot: "bg-blue-500" },
          { label: "Siswa terlambat", value: rekap.totalSiswa, note: "Siswa berbeda", dot: "bg-slate-400" },
          { label: "Kelas terdampak", value: rekap.perKelas.length, note: `Semester ${labelSemester(rekap.semester)}`, dot: "bg-indigo-500" },
        ]}
      />

      {rekap.totalKejadian === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-16 text-center">
          <CalendarX2 size={26} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">Tidak ada catatan keterlambatan pada {labelBulan(ym)}</p>
          <p className="mt-0.5 text-xs text-slate-400">Pilih bulan lain untuk melihat rekapnya.</p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:items-start">
          {/* ---------- Per kelas ---------- */}
          <Panel title="Per kelas" description="Diurutkan dari yang paling sering terlambat." className="overflow-hidden">
            <div className="-mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="w-14 py-2.5 pl-5 pr-2 text-center sm:pl-6">No</th>
                    <th className="px-3 py-2.5">Kelas</th>
                    <th className="px-3 py-2.5 text-right">Siswa</th>
                    <th className="py-2.5 pl-3 pr-5 text-right sm:pr-6">Kejadian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rekap.perKelas.map((k, i) => (
                    <tr key={k.kelas} className="transition hover:bg-slate-50/60">
                      <td className="py-3 pl-5 pr-2 text-center sm:pl-6">
                        <NoBadge n={i + 1} />
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-800">{k.kelas}</p>
                        <div className="mt-1.5 h-1 w-full max-w-[9rem] overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.max(6, (k.kejadian / terbanyak) * 100)}%` }} />
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-500">{k.siswa}</td>
                      <td className="py-3 pl-3 pr-5 text-right font-display font-semibold tabular-nums text-slate-900 sm:pr-6">{k.kejadian}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          {/* ---------- Per siswa ---------- */}
          <Panel title="Per siswa" description="Ketuk baris untuk melihat tanggal, jam, dan alasan setiap keterlambatan." className="overflow-hidden">
            <ol className="-mx-5 -mb-5 divide-y divide-slate-100 sm:-mx-6 sm:-mb-6">
              {rekap.perSiswa.map((s, i) => {
                const r = ringkasStatus(s.status);
                return (
                  <li key={s.siswa_id}>
                    <details className="group print:open">
                      <summary className="flex cursor-pointer list-none items-start gap-3 px-5 py-3.5 transition hover:bg-slate-50/60 sm:px-6 [&::-webkit-details-marker]:hidden">
                        <span className="mt-0.5">
                          <NoBadge n={i + 1} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-slate-800">{s.nama}</span>
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {s.kelas} · NIS {s.nis}
                          </span>
                          <span className="mt-2 block">
                            <StatusChip teks={r.teks} nada={r.nada} />
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-display text-xl font-semibold leading-none tabular-nums text-slate-900">{s.bulanIni}x</span>
                          <span className="mt-1 block text-[10px] text-slate-400">bulan ini</span>
                        </span>
                        <ChevronDown size={16} className="mt-1 shrink-0 text-slate-300 transition group-open:rotate-180 print:hidden" />
                      </summary>

                      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6 sm:pl-[4.25rem]">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              <th className="w-8 pb-1.5 text-left">No</th>
                              <th className="pb-1.5">Tanggal</th>
                              <th className="pb-1.5">Jam</th>
                              <th className="pb-1.5">Alasan</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70">
                            {s.kejadian.map((k, j) => (
                              <tr key={k.id} className="align-top">
                                <td className="py-1.5 tabular-nums text-slate-400">{j + 1}</td>
                                <td className="whitespace-nowrap py-1.5 pr-3 font-medium tabular-nums text-slate-700">{formatTanggal(k.tanggal)}</td>
                                <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums text-slate-700">{k.jam_datang}</td>
                                <td className="py-1.5 text-slate-600">{k.alasan}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
      )}
    </div>
  );
}
