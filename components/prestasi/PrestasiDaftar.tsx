"use client";

import Select from "@/components/ui/Select";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, ExternalLink, Inbox, Pencil, Search, Trash2 } from "lucide-react";
import { hapusPrestasi, hapusPrestasiBanyak } from "@/lib/actions-prestasi";
import { formatTanggal, labelSemester } from "@/lib/bk-config";
import { TINGKAT_LIST, type PrestasiItem } from "@/lib/prestasi-config";
import { NoBadge, Panel, inputClass, tombolSekunder } from "@/components/bk/ui";
import { LencanaBidang, LencanaCapaian, LencanaTingkat } from "./Lencana";
import { unduhCsvPrestasi } from "./csv";

interface Props {
  semester: string;
  semesterList: string[];
  items: PrestasiItem[];
}

const aksiKecil =
  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition disabled:opacity-50";

export default function PrestasiDaftar({ semester, semesterList, items }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState("");
  const [bidang, setBidang] = useState<"" | "akademik" | "non_akademik">("");
  const [tingkat, setTingkat] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [pilih, setPilih] = useState<Set<string>>(new Set());

  const tampil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return items.filter(
      (p) =>
        (!bidang || p.bidang === bidang) &&
        (!tingkat || p.tingkat === tingkat) &&
        (!kata || `${p.nama} ${p.kelas} ${p.nama_lomba} ${p.penyelenggara ?? ''}`.toLowerCase().includes(kata))
    );
  }, [items, q, bidang, tingkat]);

  const hapus = (p: PrestasiItem) => {
    if (!window.confirm(`Hapus prestasi ${p.nama} (${p.nama_lomba})? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(async () => {
      const r = await hapusPrestasi(p.id);
      setPesan(r.success ? null : r.message);
      if (r.success) {
        setPilih((s) => {
          const n = new Set(s);
          n.delete(p.id);
          return n;
        });
        router.refresh();
      }
    });
  };

  const idTampil = tampil.map((p) => p.id);
  const semuaDipilih = idTampil.length > 0 && idTampil.every((id) => pilih.has(id));
  const jumlahPilih = idTampil.filter((id) => pilih.has(id)).length;
  const togglePilih = (id: string) =>
    setPilih((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const toggleSemua = () => setPilih(semuaDipilih ? new Set() : new Set(idTampil));

  const hapusTerpilih = () => {
    const ids = idTampil.filter((id) => pilih.has(id));
    if (ids.length === 0) return;
    if (!window.confirm(`Hapus ${ids.length} prestasi yang dipilih? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(async () => {
      const r = await hapusPrestasiBanyak(ids);
      setPesan(r.success ? null : r.message);
      if (r.success) {
        setPilih(new Set());
        router.refresh();
      }
    });
  };

  const filterBidang = [
    { v: "", t: "Semua" },
    { v: "akademik", t: "Akademik" },
    { v: "non_akademik", t: "Non-akademik" },
  ] as const;

  return (
    <Panel
      title="Daftar prestasi"
      description={`${tampil.length.toLocaleString("id-ID")} dari ${items.length.toLocaleString("id-ID")} prestasi · ${labelSemester(semester)}`}
      action={
        <button type="button" disabled={tampil.length === 0} onClick={() => unduhCsvPrestasi(tampil, `prestasi-${semester.replace("/", "-")}`)} className={tombolSekunder}>
          <Download size={15} /> Unduh CSV
        </button>
      }
      className="overflow-hidden"
    >
      {/* Filter */}
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px_190px]">
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama siswa, kelas, atau lomba"
              aria-label="Cari prestasi"
              className={`${inputClass} !mt-0 pl-10`}
            />
          </div>
          <Select value={semester} onChange={(e) => router.push(`/admin/prestasi/daftar?semester=${encodeURIComponent(e.target.value)}`)} aria-label="Semester" className={`${inputClass} !mt-0`}>
            {semesterList.map((s) => (
              <option key={s} value={s}>
                {labelSemester(s)}
              </option>
            ))}
          </Select>
          <Select value={tingkat} onChange={(e) => setTingkat(e.target.value)} aria-label="Tingkat" className={`${inputClass} !mt-0`}>
            <option value="">Semua tingkat</option>
            {TINGKAT_LIST.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid w-full grid-cols-3 gap-1 rounded-2xl bg-slate-200/60 p-1 sm:inline-grid sm:w-auto">
          {filterBidang.map((b) => (
            <button
              key={b.v}
              type="button"
              aria-pressed={bidang === b.v}
              onClick={() => setBidang(b.v)}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold transition-all sm:px-4 ${
                bidang === b.v ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,.12)]" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {b.t}
            </button>
          ))}
        </div>
        {jumlahPilih > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
            <p className="text-xs font-medium text-rose-800">{jumlahPilih} prestasi dipilih</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPilih(new Set())} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-white">
                Batal pilih
              </button>
              <button type="button" onClick={hapusTerpilih} disabled={isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50">
                <Trash2 size={13} /> Hapus terpilih
              </button>
            </div>
          </div>
        )}
        {pesan && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{pesan}</p>}
      </div>

      {tampil.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-12 text-center">
          <Inbox size={22} className="mx-auto text-slate-300" />
          <p className="mt-2 text-sm font-medium text-slate-600">{items.length === 0 ? "Belum ada prestasi di semester ini" : "Tidak ada prestasi yang cocok"}</p>
          <p className="mt-0.5 text-xs text-slate-400">{items.length === 0 ? "Tambahkan lewat tab Input." : "Ubah kata kunci atau filter."}</p>
        </div>
      ) : (
        <>
          {/* Tabel (layar sedang ke atas) */}
          <div className="-mx-5 -mb-5 mt-5 hidden overflow-x-auto sm:-mx-6 sm:-mb-6 md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="w-10 py-2.5 pl-5 sm:pl-6">
                    <input type="checkbox" checked={semuaDipilih} onChange={toggleSemua} aria-label="Pilih semua prestasi yang tampil" className="h-4 w-4 rounded border-slate-300 accent-blue-600" style={{ width: "1rem", padding: 0 }} />
                  </th>
                  <th className="w-14 px-2 py-2.5 text-center">No</th>
                  <th className="px-3 py-2.5">Siswa</th>
                  <th className="px-3 py-2.5">Lomba</th>
                  <th className="px-3 py-2.5">Kategori</th>
                  <th className="px-3 py-2.5">Capaian</th>
                  <th className="px-3 py-2.5">Sertifikat</th>
                  <th className="w-44 py-2.5 pl-2 pr-5 sm:pr-6">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tampil.map((p, i) => (
                  <tr key={p.id} className="align-top transition hover:bg-slate-50/60">
                    <td className="py-3.5 pl-5 sm:pl-6">
                      <input type="checkbox" checked={pilih.has(p.id)} onChange={() => togglePilih(p.id)} aria-label={`Pilih prestasi ${p.nama}`} className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-600" style={{ width: "1rem", padding: 0 }} />
                    </td>
                    <td className="px-2 py-3.5 text-center">
                      <NoBadge n={i + 1} />
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-semibold text-slate-800">{p.nama}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">Kelas {p.kelas}</p>
                    </td>
                    <td className="max-w-[16rem] px-3 py-3.5">
                      <p className="break-words font-medium leading-snug text-slate-700">{p.nama_lomba}</p>
                      {p.penyelenggara && <p className="mt-0.5 text-[12px] text-slate-500">{p.penyelenggara}</p>}
                      <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">{formatTanggal(p.tanggal_lomba)}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex flex-col items-start gap-1.5">
                        <LencanaBidang bidang={p.bidang} />
                        <LencanaTingkat tingkat={p.tingkat} />
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <LencanaCapaian capaian={p.capaian} />
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-slate-500">
                      {p.no_sertifikat && <p className="break-all tabular-nums">{p.no_sertifikat}</p>}
                      {p.link_sertifikat ? (
                        <a href={p.link_sertifikat} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
                          Buka <ExternalLink size={12} />
                        </a>
                      ) : (
                        !p.no_sertifikat && <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="py-3.5 pl-2 pr-5 text-right sm:pr-6">
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/prestasi/ubah/${p.id}`} aria-label={`Ubah prestasi ${p.nama}`} className={`${aksiKecil} bg-slate-100 hover:bg-blue-50 hover:text-blue-700`}>
                          <Pencil size={13} /> Ubah
                        </Link>
                        <button type="button" onClick={() => hapus(p)} disabled={isPending} aria-label={`Hapus prestasi ${p.nama}`} className={`${aksiKecil} bg-slate-100 hover:bg-rose-50 hover:text-rose-700`}>
                          <Trash2 size={13} /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Kartu (HP) */}
          <ol className="mt-5 divide-y divide-slate-100 md:hidden">
            {tampil.map((p, i) => (
              <li key={p.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <NoBadge n={i + 1} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">{p.nama}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Kelas {p.kelas} · {formatTanggal(p.tanggal_lomba)}
                  </p>
                  <p className="mt-2 break-words text-[13px] leading-snug text-slate-700">{p.nama_lomba}</p>
                  {p.penyelenggara && <p className="mt-0.5 text-[12px] text-slate-500">{p.penyelenggara}</p>}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <LencanaCapaian capaian={p.capaian} />
                    <LencanaBidang bidang={p.bidang} />
                    <LencanaTingkat tingkat={p.tingkat} />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <label className="mr-auto flex items-center gap-2 text-[11px] font-medium text-slate-500">
                      <input type="checkbox" checked={pilih.has(p.id)} onChange={() => togglePilih(p.id)} className="h-4 w-4 rounded border-slate-300 accent-blue-600" style={{ width: "1rem", padding: 0 }} />
                      Pilih
                    </label>
                    <Link href={`/admin/prestasi/ubah/${p.id}`} aria-label={`Ubah prestasi ${p.nama}`} className={`${aksiKecil} bg-slate-100 hover:bg-blue-50 hover:text-blue-700`}>
                      <Pencil size={13} /> Ubah
                    </Link>
                    <button type="button" onClick={() => hapus(p)} disabled={isPending} aria-label={`Hapus prestasi ${p.nama}`} className={`${aksiKecil} bg-slate-100 hover:bg-rose-50 hover:text-rose-700`}>
                      <Trash2 size={13} /> Hapus
                    </button>
                  </div>
                  {(p.no_sertifikat || p.link_sertifikat) && (
                    <p className="mt-2 break-all text-[11px] text-slate-500">
                      {p.no_sertifikat}
                      {p.link_sertifikat && (
                        <a href={p.link_sertifikat} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex items-center gap-1 font-semibold text-blue-600">
                          Buka sertifikat <ExternalLink size={11} />
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </Panel>
  );
}
