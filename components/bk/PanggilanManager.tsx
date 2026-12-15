"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, CheckCircle2, Loader2, Printer, Trash2, XCircle } from "lucide-react";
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

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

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

  // Kerangka kotak
  const dasar = "rounded-xl border p-3";

  if (p) {
    const nilai = p.hadir === null ? "" : p.hadir ? "ya" : "tidak";
    return (
      <div className={`${dasar} ${p.hadir === true ? "border-emerald-200 bg-emerald-50/50" : p.hadir === false ? "border-rose-200 bg-rose-50/50" : "border-blue-200 bg-blue-50/40"}`}>
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Tahap {tahap}</p>
        <p className="mt-1 text-xs font-semibold text-slate-800">
          {formatTanggal(p.tanggal)}
          {p.jam ? ` · ${p.jam}` : ""}
        </p>
        <select
          aria-label={`Status kehadiran tahap ${tahap}`}
          value={nilai}
          disabled={isPending}
          onChange={(e) => jalankan(() => ubahStatusPanggilan(p.id, e.target.value === "" ? null : e.target.value === "ya"))}
          className={`${fieldClass} mt-2`}
        >
          <option value="">Terjadwal</option>
          <option value="ya">Orang tua hadir</option>
          <option value="tidak">Tidak hadir</option>
        </select>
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

  if (!tercapai) {
    return (
      <div className={`${dasar} border-dashed border-slate-200 bg-slate-50/60`}>
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Tahap {tahap}</p>
        <p className="mt-1 text-[11px] leading-snug text-slate-400">
          Setelah {syarat}x terlambat ({syarat - item.status.jumlah}x lagi)
        </p>
      </div>
    );
  }

  return (
    <div className={`${dasar} border-amber-300 bg-amber-50`}>
      <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">Tahap {tahap}</p>
      {!buka ? (
        <>
          <p className="mt-1 text-[11px] leading-snug text-amber-800">Belum dijadwalkan</p>
          <button
            type="button"
            onClick={() => {
              setTanggal(hariIni());
              setJam("");
              setBuka(true);
            }}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-2 text-[11px] font-semibold text-white transition hover:bg-amber-700"
          >
            <CalendarPlus size={13} /> Jadwalkan
          </button>
        </>
      ) : (
        <div className="mt-2 space-y-2">
          <input type="date" aria-label="Tanggal panggilan" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={fieldClass} />
          <input type="time" aria-label="Jam panggilan (opsional)" value={jam} onChange={(e) => setJam(e.target.value)} className={fieldClass} />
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
  const perluTindakan = items.filter((i) => i.status.tindakLanjut || i.status.tahapBelumDipanggil.length > 0).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#14213d]">{items.length} siswa terlambat {PER_TAHAP}x atau lebih</p>
          <p className="text-xs text-slate-500">
            {perluTindakan > 0 ? `${perluTindakan} perlu tindakan (panggilan belum dijadwalkan / tindak lanjut).` : "Semua panggilan yang jatuh tempo sudah dijadwalkan."}
          </p>
        </div>
        <select
          aria-label="Pilih semester"
          value={semester}
          onChange={(e) => router.push(`/admin/bk/panggilan?semester=${encodeURIComponent(e.target.value)}`)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        >
          {semesterOptions.map((s) => (
            <option key={s} value={s}>
              {labelSemester(s)}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            notice.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {notice.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada siswa yang mencapai {PER_TAHAP}x terlambat pada semester {labelSemester(semester)}.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((it) => {
            const r = ringkasStatus(it.status);
            return (
              <li key={it.siswa.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {it.siswa.nama}
                      {!it.siswa.aktif && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">nonaktif</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Kelas {it.siswa.kelas} · NIS {it.siswa.nis}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusChip teks={r.teks} nada={r.nada} />
                    <span className="shrink-0 text-right">
                      <span className="block text-xl font-bold leading-none text-[#14213d]">{it.status.jumlah}x</span>
                    </span>
                  </div>
                </div>

                {it.status.tindakLanjut && (
                  <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-700">
                    Siswa ini sudah terlambat lebih dari {PER_TAHAP * JUMLAH_TAHAP} kali pada semester ini. Perlu tindak lanjut di luar panggilan tahap 1–{JUMLAH_TAHAP} sesuai kebijakan sekolah.
                  </p>
                )}

                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {[1, 2, 3].map((t) => (
                    <KotakTahap key={t} item={it} semester={semester} tahap={t} setNotice={setNotice} />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
