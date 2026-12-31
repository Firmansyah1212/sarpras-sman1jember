"use client";

import { Jam, Tanggal } from "@/components/ui/PemilihWaktu";
import Select from "@/components/ui/Select";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, CheckCircle2, Loader2, PhoneOff, Printer, Trash2, TriangleAlert, XCircle } from "lucide-react";
import { hapusPanggilan, jadwalkanPanggilan, ubahStatusPanggilan } from "@/lib/actions-bk";
import {
  JUMLAH_TAHAP,
  PER_TAHAP,
  formatTanggal,
  labelSemester,
  ringkasStatus,
  type PanggilanItem,
} from "@/lib/bk-config";
import type { PanggilanSiswa } from "@/lib/bk";
import StatusChip from "./StatusChip";
import { BkStatStrip, NoBadge } from "./ui";

const fieldClass =
  "w-full rounded-lg border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 outline-none transition focus:!border-blue-500 focus:!ring-4 focus:!ring-blue-500/10";

const p2 = (n: number) => String(n).padStart(2, "0");
const hariIni = () => {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};

type Notice = { type: "success" | "error"; text: string } | null;

interface Props {
  semester: string;
  semesterOptions: string[];
  items: PanggilanSiswa[];
}

function KotakTahap({
  item,
  semester,
  tahap,
  setNotice,
}: {
  item: PanggilanSiswa;
  semester: string;
  tahap: number;
  setNotice: (n: Notice) => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [buka, setBuka] = useState(false);
  const [tanggal, setTanggal] = useState("");
  const [jam, setJam] = useState("");

  const p: PanggilanItem | undefined = item.panggilan.find((x) => x.tahap === tahap);
  const syarat = tahap * PER_TAHAP;
  const tercapai = item.status.jumlah >= syarat;

  const jalankan = (fn: () => Promise<{ success: boolean; message: string }>, setelah?: () => void) =>
    startTransition(async () => {
      const r = await fn();
      setNotice({ type: r.success ? "success" : "error", text: r.message });
      if (r.success) {
        setelah?.();
        router.refresh();
      }
    });

  const jadwalkan = () =>
    jalankan(
      () => jadwalkanPanggilan({ siswa_id: item.siswa.id, semester, tahap, tanggal, jam }),
      () => setBuka(false)
    );

  const dasar = "flex h-full flex-col rounded-xl border p-3.5";
  const judul = (warna: string, titik: string, teks?: string) => (
    <div className="flex items-center justify-between gap-2">
      <p className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider ${warna}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${titik}`} />
        Tahap {tahap}
      </p>
      {teks && <span className="text-[10px] font-medium text-slate-400">{teks}</span>}
    </div>
  );

  // ---- sudah dijadwalkan ----
  if (p) {
    const nilai = p.hadir === null ? "" : p.hadir ? "ya" : "tidak";
    const tema =
      p.hadir === true
        ? { kotak: "border-emerald-200 bg-emerald-50/50", warna: "text-emerald-700", titik: "bg-emerald-500" }
        : p.hadir === false
          ? { kotak: "border-rose-200 bg-rose-50/50", warna: "text-rose-700", titik: "bg-rose-500" }
          : { kotak: "border-blue-200 bg-blue-50/40", warna: "text-blue-700", titik: "bg-blue-500" };
    return (
      <div className={`${dasar} ${tema.kotak}`}>
        {judul(tema.warna, tema.titik, p.hadir === true ? "Hadir" : p.hadir === false ? "Tidak hadir" : "Terjadwal")}
        <p className="mt-2 font-display text-sm font-semibold tabular-nums text-slate-900">
          {formatTanggal(p.tanggal)}
          {p.jam && <span className="font-normal text-slate-400"> · {p.jam}</span>}
        </p>
        <Select
          aria-label={`Status kehadiran tahap ${tahap}`}
          value={nilai}
          disabled={isPending}
          onChange={(e) => jalankan(() => ubahStatusPanggilan(p.id, e.target.value === "" ? null : e.target.value === "ya"))}
          className={`${fieldClass} mt-2.5`}
        >
          <option value="">Terjadwal</option>
          <option value="ya">Orang tua hadir</option>
          <option value="tidak">Tidak hadir</option>
        </Select>
        <div className="mt-2 flex items-center gap-1.5">
          <a
            href={`/admin/bk/surat/${p.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            <Printer size={13} /> Cetak surat
          </a>
          <button
            type="button"
            disabled={isPending}
            aria-label={`Hapus jadwal tahap ${tahap}`}
            onClick={() => {
              if (window.confirm(`Hapus jadwal panggilan tahap ${tahap} untuk ${item.siswa.nama}?`)) jalankan(() => hapusPanggilan(p.id));
            }}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-600 disabled:opacity-50"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  }

  // ---- belum waktunya ----
  if (!tercapai) {
    return (
      <div className={`${dasar} border-dashed border-slate-200 bg-slate-50/50`}>
        {judul("text-slate-400", "bg-slate-300")}
        <p className="mt-2 text-xs leading-snug text-slate-400">
          Setelah {syarat}x terlambat
          <span className="block text-[11px]">({syarat - item.status.jumlah}x lagi)</span>
        </p>
      </div>
    );
  }

  // ---- jatuh tempo, belum dijadwalkan ----
  return (
    <div className={`${dasar} border-amber-300/80 bg-amber-50`}>
      {judul("text-amber-800", "bg-amber-500", "Jatuh tempo")}
      {!buka ? (
        <>
          <p className="mt-2 text-xs leading-snug text-amber-800">Belum dijadwalkan</p>
          <button
            type="button"
            onClick={() => {
              setTanggal(hariIni());
              setJam("");
              setBuka(true);
            }}
            className="mt-auto inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-2 text-[11px] font-semibold text-white shadow-sm transition hover:bg-amber-700"
          >
            <CalendarPlus size={13} /> Jadwalkan
          </button>
        </>
      ) : (
        <div className="mt-2.5 space-y-2">
          <Tanggal aria-label="Tanggal panggilan" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={fieldClass} />
          <Jam aria-label="Jam panggilan (opsional)" value={jam} onChange={(e) => setJam(e.target.value)} className={fieldClass} />
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={isPending || !tanggal}
              onClick={jadwalkan}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-2 text-[11px] font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
            >
              {isPending && <Loader2 size={12} className="animate-spin" />} Simpan
            </button>
            <button type="button" onClick={() => setBuka(false)} className="rounded-lg px-2.5 py-2 text-[11px] font-semibold text-slate-500 hover:bg-white">
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PanggilanManager({ semester, semesterOptions, items }: Props) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice>(null);

  const perluJadwal = items.filter((i) => i.status.tahapBelumDipanggil.length > 0).length;
  const tindakLanjut = items.filter((i) => i.status.tindakLanjut).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-600">Periode</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{labelSemester(semester)}</h2>
        </div>
        <Select
          aria-label="Pilih tahun ajaran"
          value={semester}
          onChange={(e) => router.push(`/admin/bk/panggilan?semester=${encodeURIComponent(e.target.value)}`)}
          className="h-11 w-auto rounded-xl border border-slate-200 bg-white px-4 py-0 text-sm font-semibold text-slate-800 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        >
          {semesterOptions.map((s) => (
            <option key={s} value={s}>
              {labelSemester(s)}
            </option>
          ))}
        </Select>
      </div>

      <BkStatStrip
        items={[
          { label: `Terlambat ${PER_TAHAP}x atau lebih`, value: items.length, note: "Siswa pada tahun ajaran ini", dot: "bg-slate-400" },
          { label: "Perlu dijadwalkan", value: perluJadwal, note: "Panggilan jatuh tempo", dot: "bg-amber-500", highlight: perluJadwal > 0 },
          { label: "Tindak lanjut", value: tindakLanjut, note: `Lebih dari ${PER_TAHAP * JUMLAH_TAHAP}x terlambat`, dot: "bg-rose-500" },
        ]}
      />

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
            notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-16 text-center">
          <PhoneOff size={26} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Belum ada siswa yang mencapai {PER_TAHAP}x terlambat pada {labelSemester(semester)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Siswa akan muncul di sini otomatis saat terlambat ke-{PER_TAHAP}.</p>
        </div>
      ) : (
        <ol className="space-y-3">
          {items.map((it, idx) => {
            const r = ringkasStatus(it.status);
            return (
              <li key={it.siswa.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5">
                    <NoBadge n={idx + 1} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold tracking-tight text-slate-900">
                          {it.siswa.nama}
                          {!it.siswa.aktif && (
                            <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 align-middle text-[10px] font-semibold text-slate-500">nonaktif</span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Kelas {it.siswa.kelas} · NIS {it.siswa.nis}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-2xl font-semibold leading-none tabular-nums text-slate-900">{it.status.jumlah}x</p>
                        <p className="mt-1 text-[10px] text-slate-400">terlambat</p>
                      </div>
                    </div>
                    <div className="mt-2.5">
                      <StatusChip teks={r.teks} nada={r.nada} />
                    </div>
                  </div>
                </div>

                {it.status.tindakLanjut && (
                  <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-relaxed text-rose-700">
                    <TriangleAlert size={15} className="mt-0.5 shrink-0" />
                    Terlambat lebih dari {PER_TAHAP * JUMLAH_TAHAP} kali pada tahun ajaran ini. Perlu tindak lanjut di luar panggilan tahap 1–{JUMLAH_TAHAP} sesuai
                    kebijakan sekolah.
                  </p>
                )}

                <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  {[1, 2, 3].map((t) => (
                    <KotakTahap key={t} item={it} semester={semester} tahap={t} setNotice={setNotice} />
                  ))}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
