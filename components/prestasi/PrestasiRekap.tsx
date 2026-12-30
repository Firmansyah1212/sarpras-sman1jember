"use client";

import { Bulan } from "@/components/ui/PemilihWaktu";
import Select from "@/components/ui/Select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarX2, ChevronLeft, ChevronRight, Download, Printer } from "lucide-react";
import { formatTanggal, geserBulan, labelBulan, labelSemester } from "@/lib/bk-config";
import { labelTahun } from "@/lib/prestasi-config";
import type { RekapData } from "@/lib/prestasi";
import { NoBadge, Panel, BkStatStrip, tombolSekunder } from "@/components/bk/ui";
import { LencanaBidang, LencanaCapaian, LencanaTingkat } from "./Lencana";
import { unduhCsvPrestasi } from "./csv";

interface Props {
  data: RekapData;
  semesterList: string[];
  tahunList: { kalender: string[]; ajaran: string[] };
}

const navBtn =
  "flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900";

export default function PrestasiRekap({ data, semesterList, tahunList }: Props) {
  const router = useRouter();
  const { mode, kunci, rekap, items } = data;
  const judul = mode === "bulan" ? labelBulan(kunci) : mode === "semester" ? labelSemester(kunci) : labelTahun(kunci);
  const sel = (t: string) => rekap.perTingkat.find((x) => x.tingkat === t)?.sel.total ?? 0;
  const terbanyakBulan = Math.max(1, ...data.perBulan.map((b) => b.total));

  const urlSemester = (s: string) => `/admin/prestasi/rekap?mode=semester&semester=${encodeURIComponent(s)}`;
  const tab = (aktif: boolean) =>
    `rounded-xl px-4 py-2 text-[13px] font-semibold transition-all ${
      aktif ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,.12)]" : "text-slate-500 hover:text-slate-900"
    }`;

  return (
    <div className="space-y-6">
      {/* Pemilih periode + aksi */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/60 p-1">
            <Link href={mode === "bulan" ? `/admin/prestasi/rekap?mode=bulan&bulan=${kunci}` : "/admin/prestasi/rekap?mode=bulan"} replace className={`${tab(mode === "bulan")} text-center`} aria-current={mode === "bulan" ? "page" : undefined}>
              Bulanan
            </Link>
            <Link href={urlSemester(data.semester)} replace className={`${tab(mode === "semester")} text-center`} aria-current={mode === "semester" ? "page" : undefined}>
              Semester
            </Link>
            <Link href={mode === "tahun" ? `/admin/prestasi/rekap?mode=tahun&tahun=${encodeURIComponent(kunci)}` : "/admin/prestasi/rekap?mode=tahun"} replace className={`${tab(mode === "tahun")} text-center`} aria-current={mode === "tahun" ? "page" : undefined}>
              Tahun
            </Link>
          </div>

          {mode === "bulan" ? (
            <div className="flex items-center gap-2">
              <Link href={`/admin/prestasi/rekap?mode=bulan&bulan=${geserBulan(kunci, -1)}`} aria-label="Bulan sebelumnya" className={navBtn}>
                <ChevronLeft size={16} />
              </Link>
              <Bulan
                required
                value={kunci}
                onChange={(e) => e.target.value && router.push(`/admin/prestasi/rekap?mode=bulan&bulan=${e.target.value}`)}
                aria-label="Pilih bulan"
                className="h-11 w-auto rounded-xl border border-slate-200 bg-white px-4 py-0 text-sm font-semibold text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
              <Link href={`/admin/prestasi/rekap?mode=bulan&bulan=${geserBulan(kunci, 1)}`} aria-label="Bulan berikutnya" className={navBtn}>
                <ChevronRight size={16} />
              </Link>
            </div>
          ) : mode === "semester" ? (
            <Select
              value={kunci}
              onChange={(e) => router.push(urlSemester(e.target.value))}
              aria-label="Pilih semester"
              className="h-11 w-auto rounded-xl border border-slate-200 bg-white px-4 py-0 text-sm font-semibold text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              {semesterList.map((s) => (
                <option key={s} value={s}>
                  {labelSemester(s)}
                </option>
              ))}
            </Select>
          ) : (
            <Select
              value={kunci}
              onChange={(e) => router.push(`/admin/prestasi/rekap?mode=tahun&tahun=${encodeURIComponent(e.target.value)}`)}
              aria-label="Pilih tahun"
              className="h-11 w-auto rounded-xl border border-slate-200 bg-white px-4 py-0 text-sm font-semibold text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              <optgroup label="Tahun kalender (Jan-Des)">
                {tahunList.kalender.map((t) => (
                  <option key={t} value={t}>
                    {labelTahun(t)}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Tahun ajaran (Jul-Jun)">
                {tahunList.ajaran.map((t) => (
                  <option key={t} value={t}>
                    {labelTahun(t)}
                  </option>
                ))}
              </optgroup>
            </Select>
          )}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => unduhCsvPrestasi(items, `prestasi-${kunci.replace("/", "-")}`)} disabled={items.length === 0} className={tombolSekunder}>
            <Download size={15} /> Unduh CSV
          </button>
          <button type="button" onClick={() => window.print()} className={tombolSekunder}>
            <Printer size={15} /> Cetak
          </button>
        </div>
      </div>

      <div className="hidden print:block">
        <h2 className="text-lg font-bold">Rekap Prestasi Siswa — {judul}</h2>
      </div>

      <BkStatStrip
        items={[
          { label: "Total prestasi", value: rekap.total, note: judul, dot: "bg-blue-500" },
          { label: "Akademik", value: rekap.akademik, note: "Prestasi akademik", dot: "bg-sky-500" },
          { label: "Non-akademik", value: rekap.nonAkademik, note: "Prestasi non-akademik", dot: "bg-violet-500" },
          { label: "Nasional", value: sel("nasional"), note: "Tingkat nasional", dot: "bg-amber-500" },
          { label: "Internasional", value: sel("internasional"), note: "Tingkat internasional", dot: "bg-rose-500" },
        ]}
      />

      {rekap.total === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-16 text-center">
          <CalendarX2 size={26} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">Belum ada prestasi pada {judul}</p>
          <p className="mt-0.5 text-xs text-slate-400">Pilih periode lain untuk melihat rekapnya.</p>
        </div>
      ) : (
        <>
          <div className={`grid gap-6 ${mode !== "bulan" ? "xl:grid-cols-2" : ""} xl:items-start`}>
            {/* ---------- Per tingkat ---------- */}
            <Panel title="Rekap per tingkat" description="Dihitung otomatis dari data prestasi." className="overflow-hidden">
              <div className="-mx-5 -mb-5 -mt-5 sm:-mx-6 sm:-mb-6 sm:-mt-6">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      <th className="w-12 py-2.5 pl-4 pr-1 text-center sm:w-14 sm:pl-6 sm:pr-2">No</th>
                      <th className="px-3 py-2.5">Tingkat</th>
                      <th className="px-2 py-2.5 text-right sm:px-3"><span className="sm:hidden">Akad.</span><span className="hidden sm:inline">Akademik</span></th>
                      <th className="px-2 py-2.5 text-right sm:px-3"><span className="sm:hidden">Non</span><span className="hidden sm:inline">Non-akademik</span></th>
                      <th className="py-2.5 pl-3 pr-5 text-right sm:pr-6">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rekap.perTingkat.map((t, i) => (
                      <tr key={t.tingkat} className="transition hover:bg-slate-50/60">
                        <td className="py-3 pl-5 pr-2 text-center sm:pl-6">
                          <NoBadge n={i + 1} />
                        </td>
                        <td className="px-3 py-3 font-semibold text-slate-800">{t.label}</td>
                        <td className="px-2 py-3 text-right tabular-nums text-slate-600 sm:px-3">{t.sel.akademik}</td>
                        <td className="px-2 py-3 text-right tabular-nums text-slate-600 sm:px-3">{t.sel.non_akademik}</td>
                        <td className="py-3 pl-3 pr-5 text-right font-display font-semibold tabular-nums text-slate-900 sm:pr-6">{t.sel.total}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-200 bg-slate-50/70 font-semibold text-slate-900">
                      <td className="py-3 pl-5 pr-2 sm:pl-6" />
                      <td className="px-3 py-3">Total</td>
                      <td className="px-2 py-3 text-right tabular-nums sm:px-3">{rekap.akademik}</td>
                      <td className="px-2 py-3 text-right tabular-nums sm:px-3">{rekap.nonAkademik}</td>
                      <td className="py-3 pl-3 pr-5 text-right font-display tabular-nums sm:pr-6">{rekap.total}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Panel>

            {/* ---------- Per bulan (semester) ---------- */}
            {mode !== "bulan" && (
              <Panel title="Rekap per bulan" description={`Rincian tiap bulan pada ${judul}.`} className="overflow-hidden">
                <div className="-mx-5 -mb-5 -mt-5 sm:-mx-6 sm:-mb-6 sm:-mt-6">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <th className="w-14 py-2.5 pl-5 pr-2 text-center sm:pl-6">No</th>
                        <th className="px-3 py-2.5">Bulan</th>
                        <th className="px-2 py-2.5 text-right sm:px-3"><span className="sm:hidden">Akad.</span><span className="hidden sm:inline">Akademik</span></th>
                        <th className="px-2 py-2.5 text-right sm:px-3"><span className="sm:hidden">Non</span><span className="hidden sm:inline">Non-akademik</span></th>
                        <th className="py-2.5 pl-3 pr-5 text-right sm:pr-6">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.perBulan.map((b, i) => (
                        <tr key={b.ym} className="transition hover:bg-slate-50/60">
                          <td className="py-3 pl-5 pr-2 text-center sm:pl-6">
                            <NoBadge n={i + 1} />
                          </td>
                          <td className="px-3 py-3">
                            <Link href={`/admin/prestasi/rekap?mode=bulan&bulan=${b.ym}`} className="font-semibold text-slate-800 hover:text-blue-600 print:no-underline">
                              {labelBulan(b.ym)}
                            </Link>
                            <div className="mt-1.5 h-1 w-full max-w-[9rem] overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-blue-500" style={{ width: b.total === 0 ? 0 : `${Math.max(6, (b.total / terbanyakBulan) * 100)}%` }} />
                            </div>
                          </td>
                          <td className="px-2 py-3 text-right tabular-nums text-slate-600 sm:px-3">{b.akademik}</td>
                          <td className="px-2 py-3 text-right tabular-nums text-slate-600 sm:px-3">{b.nonAkademik}</td>
                          <td className="py-3 pl-3 pr-5 text-right font-display font-semibold tabular-nums text-slate-900 sm:pr-6">{b.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>
            )}
          </div>

          {/* ---------- Rincian ---------- */}
          <Panel title="Rincian prestasi" description={`${items.length} prestasi pada ${judul}.`} className="overflow-hidden">
            <div className="-mx-5 -mb-5 -mt-5 hidden overflow-x-auto sm:-mx-6 sm:-mb-6 sm:-mt-6 md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="w-14 py-2.5 pl-5 pr-2 text-center sm:pl-6">No</th>
                    <th className="px-3 py-2.5">Siswa</th>
                    <th className="px-3 py-2.5">Lomba</th>
                    <th className="px-3 py-2.5">Bidang</th>
                    <th className="px-3 py-2.5">Tingkat</th>
                    <th className="py-2.5 pl-3 pr-5 sm:pr-6">Capaian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((p, i) => (
                    <tr key={p.id} className="break-inside-avoid align-top">
                      <td className="py-3 pl-5 pr-2 text-center sm:pl-6">
                        <NoBadge n={i + 1} />
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-800">{p.nama}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">Kelas {p.kelas}</p>
                      </td>
                      <td className="max-w-[18rem] px-3 py-3">
                        <p className="break-words leading-snug text-slate-700">{p.nama_lomba}</p>
                        {p.penyelenggara && <p className="mt-0.5 text-[12px] text-slate-500">{p.penyelenggara}</p>}
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">{formatTanggal(p.tanggal_lomba)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <LencanaBidang bidang={p.bidang} />
                      </td>
                      <td className="px-3 py-3">
                        <LencanaTingkat tingkat={p.tingkat} />
                      </td>
                      <td className="py-3 pl-3 pr-5 sm:pr-6">
                        <LencanaCapaian capaian={p.capaian} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ol className="divide-y divide-slate-100 md:hidden">
              {items.map((p, i) => (
                <li key={p.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                  <NoBadge n={i + 1} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">{p.nama}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Kelas {p.kelas} · {formatTanggal(p.tanggal_lomba)}
                    </p>
                    <p className="mt-1.5 break-words text-[13px] leading-snug text-slate-700">{p.nama_lomba}</p>
                    {p.penyelenggara && <p className="mt-0.5 text-[12px] text-slate-500">{p.penyelenggara}</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <LencanaCapaian capaian={p.capaian} />
                      <LencanaBidang bidang={p.bidang} />
                      <LencanaTingkat tingkat={p.tingkat} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </>
      )}
    </div>
  );
}
