"use client";

import { Jam, Tanggal } from "@/components/ui/PemilihWaktu";
import Select from "@/components/ui/Select";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Clock3, Inbox, Loader2, Search, Trash2, X, XCircle } from "lucide-react";
import { cariSiswaBk, catatKeterlambatan, hapusKeterlambatan, type SiswaCari } from "@/lib/actions-bk";
import { ALASAN_CEPAT, MAX_ALASAN, formatTanggal, type NadaStatus } from "@/lib/bk-config";
import type { RiwayatBaris } from "@/lib/bk";
import StatusChip from "./StatusChip";
import { NoBadge, Panel, inputClass, labelClass, tombolUtama } from "./ui";

const p2 = (n: number) => String(n).padStart(2, "0");
const tanggalLokal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};
const jamLokal = () => {
  const d = new Date();
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

interface Props {
  kelasList: string[];
  riwayat: RiwayatBaris[];
}

export default function KeterlambatanForm({ kelasList, riwayat }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [kelas, setKelas] = useState("");
  const [q, setQ] = useState("");
  const [hasil, setHasil] = useState<SiswaCari[]>([]);
  const [mencari, setMencari] = useState(false);
  const [pilih, setPilih] = useState<SiswaCari | null>(null);

  const [tanggal, setTanggal] = useState(""); // diisi di useEffect agar tidak beda dengan server
  const [jam, setJam] = useState("");
  const [alasan, setAlasan] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string; penting?: boolean } | null>(null);

  useEffect(() => {
    setTanggal(tanggalLokal());
    setJam(jamLokal());
  }, []);

  // Pencarian siswa (ditunda sebentar agar tidak mengirim permintaan di setiap ketikan)
  useEffect(() => {
    if (pilih) return;
    if (!kelas && q.trim().length < 2) {
      setHasil([]);
      return;
    }
    let batal = false;
    const t = setTimeout(async () => {
      setMencari(true);
      const r = await cariSiswaBk({ q, kelas });
      if (batal) return;
      setMencari(false);
      setHasil(r.items);
      if (!r.success) setStatus({ type: "error", message: r.message });
    }, 250);
    return () => {
      batal = true;
      clearTimeout(t);
    };
  }, [q, kelas, pilih]);

  const simpan = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pilih) {
      setStatus({ type: "error", message: "Pilih siswa terlebih dahulu." });
      return;
    }
    setStatus(null);
    startTransition(async () => {
      const r = await catatKeterlambatan({ siswa_id: pilih.id, tanggal, jam_datang: jam, alasan });
      setStatus({ type: r.success ? "success" : "error", message: r.message, penting: Boolean(r.tahapBaru || r.tindakLanjut) });
      if (r.success) {
        setPilih(null);
        setQ("");
        setAlasan("");
        setJam(jamLokal());
        router.refresh();
      }
    });
  };

  const hapus = (r: RiwayatBaris) => {
    if (!window.confirm(`Hapus catatan keterlambatan ${r.nama} pada ${formatTanggal(r.tanggal)} pukul ${r.jam_datang}?`)) return;
    startTransition(async () => {
      const res = await hapusKeterlambatan(r.id);
      setStatus({ type: res.success ? "success" : "error", message: res.message });
      if (res.success) router.refresh();
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
      {/* ---------- Form ---------- */}
      <Panel title="Catat keterlambatan" description="Pilih siswa, lalu isi jam datang dan alasannya.">
        <form onSubmit={simpan} className="space-y-5">
          {/* 1. Siswa */}
          {pilih ? (
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold tracking-tight text-slate-900">{pilih.nama}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Kelas {pilih.kelas} · NIS {pilih.nis}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPilih(null)}
                  aria-label="Ganti siswa"
                  className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="mt-3">
                <StatusChip teks={pilih.ringkas} nada={pilih.nada as NadaStatus} />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                <div>
                  <label htmlFor="kelas" className={labelClass}>
                    Kelas
                  </label>
                  <Select id="kelas" value={kelas} onChange={(e) => setKelas(e.target.value)} className={inputClass}>
                    <option value="">Semua</option>
                    {kelasList.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label htmlFor="cari" className={labelClass}>
                    Nama atau NIS siswa
                  </label>
                  <div className="relative">
                    <Search size={15} className="pointer-events-none absolute left-4 top-1/2 mt-0.5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="cari"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Ketik minimal 2 huruf"
                      autoComplete="off"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              </div>

              {kelasList.length === 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                  Data siswa masih kosong. Impor dulu lewat tab <b>Data Siswa</b>.
                </p>
              )}

              {(kelas || q.trim().length >= 2) && (
                <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200">
                  {mencari && (
                    <p className="flex items-center gap-2 p-3 text-xs text-slate-500">
                      <Loader2 size={14} className="animate-spin" /> Mencari...
                    </p>
                  )}
                  {!mencari && hasil.length === 0 && <p className="p-3 text-xs text-slate-500">Tidak ada siswa yang cocok.</p>}
                  <ul className="divide-y divide-slate-100">
                    {hasil.map((s, i) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setPilih(s);
                            setStatus(null);
                          }}
                          className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                        >
                          <span className="w-5 shrink-0 text-right text-[11px] font-medium tabular-nums text-slate-300">{i + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-800">{s.nama}</span>
                            <span className="block text-[11px] text-slate-500">
                              {s.kelas} · NIS {s.nis}
                            </span>
                          </span>
                          {s.status.jumlah > 0 && (
                            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600">
                              {s.status.jumlah}x
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* 2. Waktu */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tanggal" className={labelClass}>
                Tanggal
              </label>
              <Tanggal id="tanggal" required value={tanggal} max={tanggal ? tanggalLokal() : undefined} onChange={(e) => setTanggal(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="jam" className={labelClass}>
                Jam datang
              </label>
              <Jam id="jam" required value={jam} onChange={(e) => setJam(e.target.value)} className={inputClass} />
            </div>
          </div>

          {/* 3. Alasan */}
          <div>
            <label htmlFor="alasan" className={labelClass}>
              Alasan terlambat
            </label>
            <textarea
              id="alasan"
              required
              rows={3}
              maxLength={MAX_ALASAN}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Tulis alasan yang disampaikan siswa"
              className={inputClass}
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {ALASAN_CEPAT.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAlasan(a)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          {status && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
                status.type === "success"
                  ? status.penting
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {status.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
              <span>{status.message}</span>
            </div>
          )}

          <button type="submit" disabled={isPending || !pilih} className={`${tombolUtama} w-full`}>
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <Clock3 size={16} />}
            {isPending ? "Menyimpan..." : "Simpan catatan"}
          </button>
        </form>
      </Panel>

      {/* ---------- Riwayat ---------- */}
      <Panel
        title="Catatan terbaru"
        description={`${riwayat.length} catatan terakhir dari seluruh guru BK.`}
        action={
          <Link href="/admin/bk/rekap" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:gap-2.5">
            Lihat rekap <ArrowRight size={13} />
          </Link>
        }
        className="overflow-hidden"
      >
        {riwayat.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
            <Inbox size={22} className="mx-auto text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-600">Belum ada catatan keterlambatan</p>
            <p className="mt-0.5 text-xs text-slate-400">Catatan yang kamu simpan akan muncul di sini.</p>
          </div>
        ) : (
          <>
            {/* Tabel (layar sedang ke atas) */}
            <div className="-mx-5 -mb-5 hidden overflow-x-auto sm:-mx-6 sm:-mb-6 md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="w-14 py-2.5 pl-5 pr-2 text-center sm:pl-6">No</th>
                    <th className="px-3 py-2.5">Siswa</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Waktu</th>
                    <th className="px-3 py-2.5">Alasan</th>
                    <th className="w-12 py-2.5 pl-2 pr-5 sm:pr-6">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {riwayat.map((r, i) => (
                    <tr key={r.id} className="align-top transition hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-2 text-center sm:pl-6">
                        <NoBadge n={i + 1} />
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-semibold text-slate-800">{r.nama}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {r.kelas} · NIS {r.nis}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <p className="font-medium tabular-nums text-slate-700">{formatTanggal(r.tanggal)}</p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-400">pukul {r.jam_datang}</p>
                      </td>
                      <td className="max-w-[14rem] px-3 py-3.5 text-[13px] leading-snug text-slate-600">
                        <span className="line-clamp-2 break-words">{r.alasan}</span>
                      </td>
                      <td className="py-3.5 pl-2 pr-5 text-right sm:pr-6">
                        <button
                          type="button"
                          onClick={() => hapus(r)}
                          disabled={isPending}
                          aria-label={`Hapus catatan ${r.nama}`}
                          className="rounded-lg p-2 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Kartu (HP) */}
            <ol className="divide-y divide-slate-100 md:hidden">
              {riwayat.map((r, i) => (
                <li key={r.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                  <NoBadge n={i + 1} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{r.nama}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {r.kelas} · {formatTanggal(r.tanggal)} · pukul {r.jam_datang}
                    </p>
                    <p className="mt-1.5 break-words text-[13px] leading-snug text-slate-600">{r.alasan}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => hapus(r)}
                    disabled={isPending}
                    aria-label={`Hapus catatan ${r.nama}`}
                    className="shrink-0 rounded-lg p-2 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </Panel>
    </div>
  );
}
