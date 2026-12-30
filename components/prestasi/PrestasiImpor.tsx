"use client";

import Select from "@/components/ui/Select";
import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, FileSpreadsheet, Loader2, ShieldCheck, UploadCloud, XCircle } from "lucide-react";
import { imporPrestasi, type PrestasiInput } from "@/lib/actions-prestasi";
import { bacaTabelBerkas } from "@/lib/bk-impor";
import { CONTOH_CSV, petakanPrestasi, type BarisPrestasi, type HasilBacaPrestasi } from "@/lib/prestasi-impor";
import { TINGKAT_LIST, bersihkanLink, labelCapaian, type Bidang, type Tingkat } from "@/lib/prestasi-config";
import { formatTanggal } from "@/lib/bk-config";
import { NoBadge, Panel, BkStatStrip, inputClass, tombolSekunder, tombolUtama } from "@/components/bk/ui";

interface Baris extends BarisPrestasi {
  ikut: boolean;
}

const p2 = (n: number) => String(n).padStart(2, "0");
const hariIni = () => {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};

// Alasan baris belum bisa diimpor, dihitung ulang setiap kali pengguna mengubah tingkat
function masalahBaris(b: Baris, tanggalMax: string): string[] {
  const m = b.masalah.filter((x) => !x.startsWith("Tingkat tidak dikenali"));
  if (!b.tingkat) m.push(`Tingkat tidak dikenali${b.tingkatAsli ? ` ("${b.tingkatAsli}")` : ""}`);
  if (b.tanggal && b.tanggal > tanggalMax) m.push("Tanggal di masa depan");
  return m;
}

const selKecil =
  "h-9 w-auto rounded-lg border border-slate-200 bg-white px-2 py-0 text-[12px] font-medium text-slate-700 outline-none focus:border-blue-500";

export default function PrestasiImpor() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const [membaca, setMembaca] = useState(false);
  const [namaFile, setNamaFile] = useState("");
  const [hasil, setHasil] = useState<HasilBacaPrestasi | null>(null);
  const [baris, setBaris] = useState<Baris[]>([]);
  const [penyelenggara, setPenyelenggara] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const tanggalMax = hariIni();

  const pilihBerkas = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setHasil(null);
    setBaris([]);
    setNamaFile(file.name);
    setMembaca(true);
    const t = await bacaTabelBerkas(file);
    const h: HasilBacaPrestasi = t.error !== null ? { data: [], kolomTerbaca: [], error: t.error } : petakanPrestasi(t.rows);
    setHasil(h);
    setBaris(h.error === null ? h.data.map((b) => ({ ...b, ikut: true })) : []);
    setMembaca(false);
  };

  const reset = () => {
    setHasil(null);
    setBaris([]);
    setNamaFile("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const ubah = (i: number, patch: Partial<Baris>) => setBaris((arr) => arr.map((b, k) => (k === i ? { ...b, ...patch } : b)));

  const info = useMemo(() => {
    let siap = 0;
    let cekBidang = 0;
    let guru = 0;
    let bermasalah = 0;
    for (const b of baris) {
      if (b.guru) {
        guru++;
        continue;
      }
      if (masalahBaris(b, tanggalMax).length > 0) {
        bermasalah++;
        continue;
      }
      if (b.ikut) {
        siap++;
        if (!b.bidangPasti) cekBidang++;
      }
    }
    return { siap, cekBidang, guru, bermasalah };
  }, [baris, tanggalMax]);

  const aturBidangBelumPasti = (bidang: Bidang) =>
    setBaris((arr) => arr.map((b) => (b.guru || b.bidangPasti ? b : { ...b, bidang, bidangPasti: true })));

  const impor = () => {
    const kirim: PrestasiInput[] = baris
      .filter((b) => !b.guru && b.ikut && masalahBaris(b, tanggalMax).length === 0)
      .map((b) => ({
        nama: b.nama,
        kelas: b.kelas,
        nama_lomba: b.nama_lomba,
        penyelenggara: b.penyelenggara || penyelenggara,
        bidang: b.bidang,
        tingkat: b.tingkat as Tingkat,
        capaian: b.capaian,
        tanggal_lomba: b.tanggal as string,
        no_sertifikat: b.no_sertifikat,
        // Link yang bukan alamat web dikosongkan agar baris tetap bisa masuk
        link_sertifikat: bersihkanLink(b.link_sertifikat) ?? "",
      }));
    if (kirim.length === 0) return;
    setNotice(null);
    startTransition(async () => {
      const r = await imporPrestasi(kirim);
      setNotice({ type: r.success ? "success" : "error", text: r.message });
      if (r.success) {
        reset();
        router.refresh();
      }
    });
  };

  const unduhContoh = () => {
    const url = URL.createObjectURL(new Blob(["﻿" + CONTOH_CSV], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "contoh-impor-prestasi.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const linkTakValid = baris.filter((b) => !b.guru && b.ikut && b.link_sertifikat && !bersihkanLink(b.link_sertifikat)).length;

  return (
    <div className="space-y-6">
      <Panel
        title="Impor prestasi dari Excel"
        description="Unggah rekap prestasi (.xlsx atau .csv). Anda bisa memeriksa dan memperbaiki data dulu sebelum disimpan."
        action={
          <button type="button" onClick={unduhContoh} className={tombolSekunder}>
            <Download size={15} /> Contoh format
          </button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800">
            <ShieldCheck size={16} className="mt-0.5 shrink-0" />
            <span>
              Berkas dibaca di browser Anda, lalu hanya baris yang Anda setujui di pratinjau yang dikirim ke server. Impor ulang aman: prestasi
              dengan siswa, lomba, dan tanggal yang sama dilewati, jadi tidak ada data ganda.
            </span>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 text-[12px] leading-relaxed text-slate-500">
            <p className="font-semibold text-slate-600">Kolom yang dibaca (urutan bebas)</p>
            <p className="mt-1">
              NAMA PESERTA · KELAS · STATUS (GURU/SISWA) · NAMA KEGIATAN/LOMBA · JENIS PRESTASI (INTER/NAS/PROV/KAB) · TANGGAL · JUARA · NO. SERTIFIKAT ·
              LINK SERTIFIKAT. Kolom <b>Penyelenggara</b> dan <b>Bidang</b> (akademik/non-akademik) opsional. Dari Google Sheets: File &gt; Download &gt;
              Microsoft Excel (.xlsx).
            </p>
          </div>

          <label
            htmlFor="berkas-prestasi"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-slate-200">
              <UploadCloud size={20} />
            </span>
            <span className="text-sm font-semibold text-slate-800">{namaFile || "Pilih berkas Excel atau CSV"}</span>
            <span className="text-[11px] text-slate-400">.xlsx atau .csv</span>
          </label>
          <input ref={inputRef} id="berkas-prestasi" type="file" accept=".xlsx,.csv" onChange={pilihBerkas} className="sr-only" />

          {membaca && (
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 size={14} className="animate-spin" /> Membaca berkas...
            </p>
          )}

          {hasil?.error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              <XCircle size={16} className="mt-0.5 shrink-0" />
              <span>{hasil.error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {notice.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
              <span>
                {notice.text}
                {notice.type === "success" && (
                  <>
                    {" "}
                    <Link href="/admin/prestasi/daftar" className="font-semibold underline">
                      Lihat daftar
                    </Link>
                  </>
                )}
              </span>
            </div>
          )}
        </div>
      </Panel>

      {hasil?.error === null && baris.length > 0 && (
        <>
          <BkStatStrip
            items={[
              { label: "Siap diimpor", value: info.siap, note: "Baris yang akan disimpan", dot: "bg-emerald-500" },
              { label: "Cek bidang", value: info.cekBidang, note: "Bidang hanya tebakan", dot: "bg-amber-500" },
              { label: "Perlu diperbaiki", value: info.bermasalah, note: "Belum bisa diimpor", dot: "bg-rose-500" },
              { label: "Guru dilewati", value: info.guru, note: "Hanya prestasi siswa", dot: "bg-slate-400" },
            ]}
          />

          <Panel
            title="Pratinjau"
            description={`${baris.length} baris terbaca dari ${namaFile}. Kolom: ${hasil.kolomTerbaca.join(", ")}.`}
            className="overflow-hidden"
          >
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div>
                  <label htmlFor="penyelenggara-bawaan" className="text-xs font-semibold text-slate-600">
                    Penyelenggara untuk baris yang kosong <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <input
                    id="penyelenggara-bawaan"
                    value={penyelenggara}
                    onChange={(e) => setPenyelenggara(e.target.value)}
                    maxLength={150}
                    placeholder="Berkas ini tidak punya kolom penyelenggara? Isi di sini bila sama untuk semua"
                    className={inputClass}
                  />
                </div>
                {info.cekBidang > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-slate-400">Bidang yang belum pasti:</span>
                    <button type="button" onClick={() => aturBidangBelumPasti("akademik")} className={tombolSekunder}>
                      Semua akademik
                    </button>
                    <button type="button" onClick={() => aturBidangBelumPasti("non_akademik")} className={tombolSekunder}>
                      Semua non-akademik
                    </button>
                  </div>
                )}
              </div>
              {linkTakValid > 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-700">
                  {linkTakValid} link sertifikat bukan alamat web (http/https) dan akan dikosongkan saat impor.
                </p>
              )}
            </div>

            <div className="-mx-5 -mb-5 mt-5 overflow-x-auto sm:-mx-6 sm:-mb-6">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="w-14 py-2.5 pl-5 pr-2 text-center sm:pl-6">No</th>
                    <th className="px-3 py-2.5">Siswa</th>
                    <th className="px-3 py-2.5">Lomba</th>
                    <th className="px-3 py-2.5">Tingkat</th>
                    <th className="px-3 py-2.5">Capaian</th>
                    <th className="px-3 py-2.5">Bidang</th>
                    <th className="py-2.5 pl-3 pr-5 sm:pr-6">Impor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {baris.map((b, i) => {
                    const masalah = b.guru ? [] : masalahBaris(b, tanggalMax);
                    const redup = b.guru || masalah.length > 0 || !b.ikut;
                    return (
                      <tr key={b.baris} className={`align-top ${redup ? "bg-slate-50/50" : ""}`}>
                        <td className="py-3 pl-5 pr-2 text-center sm:pl-6">
                          <NoBadge n={i + 1} />
                        </td>
                        <td className={`px-3 py-3 ${redup ? "opacity-60" : ""}`}>
                          <p className="font-semibold text-slate-800">{b.nama || "-"}</p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            Kelas {b.kelas || "-"} · baris {b.baris}
                          </p>
                        </td>
                        <td className={`max-w-[17rem] px-3 py-3 ${redup ? "opacity-60" : ""}`}>
                          <p className="break-words leading-snug text-slate-700">{b.nama_lomba || "-"}</p>
                          <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">{b.tanggal ? formatTanggal(b.tanggal) : b.tanggalAsli || "-"}</p>
                        </td>
                        <td className="px-3 py-3">
                          {b.tingkat ? (
                            <span className={`text-[13px] text-slate-600 ${redup ? "opacity-60" : ""}`}>{TINGKAT_LIST.find((t) => t.value === b.tingkat)?.label}</span>
                          ) : (
                            <Select
                              aria-label={`Tingkat baris ${b.baris}`}
                              value=""
                              onChange={(e) => e.target.value && ubah(i, { tingkat: e.target.value as Tingkat })}
                              className={`${selKecil} border-rose-300`}
                            >
                              <option value="">Pilih tingkat</option>
                              {TINGKAT_LIST.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </Select>
                          )}
                        </td>
                        <td className={`px-3 py-3 text-[13px] text-slate-600 ${redup ? "opacity-60" : ""}`}>{b.capaian ? labelCapaian(b.capaian) : "-"}</td>
                        <td className="px-3 py-3">
                          <Select
                            aria-label={`Bidang baris ${b.baris}`}
                            value={b.bidang}
                            disabled={b.guru}
                            onChange={(e) => ubah(i, { bidang: e.target.value as Bidang, bidangPasti: true })}
                            className={`${selKecil} ${!b.bidangPasti && !b.guru ? "!border-amber-300 !bg-amber-50" : ""}`}
                          >
                            <option value="akademik">Akademik</option>
                            <option value="non_akademik">Non-akademik</option>
                          </Select>
                        </td>
                        <td className="py-3 pl-3 pr-5 sm:pr-6">
                          {b.guru ? (
                            <span className="text-[11px] text-slate-400">Guru, dilewati</span>
                          ) : masalah.length > 0 ? (
                            <span className="text-[11px] leading-snug text-rose-600">{masalah.join("; ")}</span>
                          ) : (
                            <input
                              type="checkbox"
                              checked={b.ikut}
                              onChange={(e) => ubah(i, { ikut: e.target.checked })}
                              aria-label={`Impor baris ${b.baris}`}
                              className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                              style={{ width: "1rem", padding: 0 }}
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={reset} disabled={isPending} className={tombolSekunder}>
              Batal
            </button>
            <button type="button" onClick={impor} disabled={isPending || info.siap === 0} className={`${tombolUtama} sm:min-w-[14rem]`}>
              {isPending ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} />}
              {isPending ? "Mengimpor..." : `Impor ${info.siap.toLocaleString("id-ID")} prestasi`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
