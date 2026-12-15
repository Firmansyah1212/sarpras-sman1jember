"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock3, Loader2, Search, Trash2, X, XCircle } from "lucide-react";
import { cariSiswaBk, catatKeterlambatan, hapusKeterlambatan, type SiswaCari } from "@/lib/actions-bk";
import { ALASAN_CEPAT, MAX_ALASAN, formatTanggal, type NadaStatus } from "@/lib/bk-config";
import type { RiwayatBaris } from "@/lib/bk";
import StatusChip from "./StatusChip";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";
const labelClass = "text-xs font-semibold text-slate-600";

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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* ---------- Form ---------- */}
      <form onSubmit={simpan} className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5">
        <div>
          <h2 className="text-sm font-bold text-[#14213d]">Catat keterlambatan</h2>
          <p className="mt-0.5 text-xs text-slate-500">Pilih siswa, lalu isi jam datang dan alasannya.</p>
        </div>

        {/* 1. Siswa */}
        {pilih ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{pilih.nama}</p>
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
            <div className="mt-2.5">
              <StatusChip teks={pilih.ringkas} nada={pilih.nada as NadaStatus} />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-[150px_1fr]">
              <div>
                <label htmlFor="kelas" className={labelClass}>Kelas</label>
                <select id="kelas" value={kelas} onChange={(e) => setKelas(e.target.value)} className={fieldClass}>
                  <option value="">Semua kelas</option>
                  {kelasList.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cari" className={labelClass}>Nama atau NIS siswa</label>
                <div className="relative">
                  <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="cari"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Ketik minimal 2 huruf"
                    autoComplete="off"
                    className={`${fieldClass} pl-9`}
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
                  {hasil.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setPilih(s);
                          setStatus(null);
                        }}
                        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition hover:bg-slate-50"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-slate-800">{s.nama}</span>
                          <span className="block text-[11px] text-slate-500">
                            {s.kelas} · NIS {s.nis}
                          </span>
                        </span>
                        {s.status.jumlah > 0 && (
                          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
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
            <label htmlFor="tanggal" className={labelClass}>Tanggal</label>
            <input id="tanggal" type="date" required value={tanggal} max={tanggal ? tanggalLokal() : undefined} onChange={(e) => setTanggal(e.target.value)} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="jam" className={labelClass}>Jam datang</label>
            <input id="jam" type="time" required value={jam} onChange={(e) => setJam(e.target.value)} className={fieldClass} />
          </div>
        </div>

        {/* 3. Alasan */}
        <div>
          <label htmlFor="alasan" className={labelClass}>Alasan terlambat</label>
          <textarea
            id="alasan"
            required
            rows={3}
            maxLength={MAX_ALASAN}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            placeholder="Tulis alasan yang disampaikan siswa"
            className={fieldClass}
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ALASAN_CEPAT.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAlasan(a)}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {status && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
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

        <button
          type="submit"
          disabled={isPending || !pilih}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Clock3 size={16} />}
          {isPending ? "Menyimpan..." : "Simpan catatan"}
        </button>
      </form>

      {/* ---------- Riwayat ---------- */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <h2 className="text-sm font-bold text-[#14213d]">Catatan terbaru</h2>
        <p className="mt-0.5 text-xs text-slate-500">15 catatan terakhir dari seluruh guru BK.</p>

        {riwayat.length === 0 ? (
          <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">Belum ada catatan keterlambatan.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {riwayat.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {r.nama} <span className="font-normal text-slate-400">· {r.kelas}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {formatTanggal(r.tanggal)} · pukul {r.jam_datang}
                  </p>
                  <p className="mt-1 break-words text-xs text-slate-600">{r.alasan}</p>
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
          </ul>
        )}
      </section>
    </div>
  );
}
