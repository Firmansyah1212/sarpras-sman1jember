"use client";

import { AlertTriangle, CalendarCheck, Clock3, DoorOpen } from "lucide-react";
import { dayNumber, monthShort, weekdayLabel, longLabel } from "@/lib/kalender";
import { roomTheme } from "../calendar/roomTheme";

interface Item {
  id: string;
  ruangan: string;
  kelas: string;
  nama: string;
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  status: string;
}

const hhmm = (t: string | null | undefined) => (t ?? "").slice(0, 5);

// Dua jadwal di ruangan yang sama saling tumpang tindih
const overlap = (a: Item, b: Item) =>
  a.ruangan === b.ruangan && hhmm(a.jam_mulai) < hhmm(b.jam_selesai) && hhmm(b.jam_mulai) < hhmm(a.jam_selesai);

export default function AdminTanggalSummary({ tanggal, data }: { tanggal: string; data: Item[] }) {
  const pada = data
    .filter((i) => String(i.tanggal).slice(0, 10) === tanggal)
    .sort((a, b) => hhmm(a.jam_mulai).localeCompare(hhmm(b.jam_mulai)));

  const disetujui = pada.filter((i) => i.status === "disetujui");
  const menunggu = pada.filter((i) => i.status === "menunggu");
  const ruangan = Array.from(new Set(disetujui.map((i) => i.ruangan)));

  const bentrok = new Set<string>();
  for (let i = 0; i < disetujui.length; i++) {
    for (let j = i + 1; j < disetujui.length; j++) {
      if (overlap(disetujui[i], disetujui[j])) {
        bentrok.add(disetujui[i].id);
        bentrok.add(disetujui[j].id);
      }
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_30px_rgba(16,24,40,.05)]" aria-live="polite">
      {/* ===== Kepala bergradasi ===== */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#12213d] via-[#16294b] to-[#1c3a6a] px-5 py-4 text-white sm:px-6">
        <span className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full border-[22px] border-white/[.05]" />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-900/30">
            <span className="text-[22px] font-bold leading-none">{dayNumber(tanggal)}</span>
            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/85">{monthShort(tanggal)}</span>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">Ruangan yang digunakan</p>
            <p className="mt-0.5 text-base font-bold tracking-tight">{weekdayLabel(tanggal)}</p>
            <p className="text-xs text-slate-300">{longLabel(tanggal)}</p>
          </div>
          <div className="ml-auto flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-300/25">
              <CalendarCheck size={12} /> {ruangan.length} ruangan · {disetujui.length} disetujui
            </span>
            {menunggu.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1.5 text-[11px] font-semibold text-amber-200 ring-1 ring-inset ring-amber-300/25">
                <Clock3 size={12} /> {menunggu.length} menunggu
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {disetujui.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
              <CalendarCheck size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-700">Tidak ada ruangan yang digunakan pada tanggal ini</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {menunggu.length > 0
                  ? `Ada ${menunggu.length} pengajuan yang masih menunggu persetujuan.`
                  : "Belum ada pengajuan untuk tanggal ini."}
              </p>
            </div>
          </div>
        ) : (
          <ul className="grid gap-2.5 lg:grid-cols-2">
            {disetujui.map((i) => {
              const t = roomTheme(i.ruangan);
              const conflict = bentrok.has(i.id);
              return (
                <li
                  key={i.id}
                  className={`relative flex items-center gap-3 overflow-hidden rounded-xl border p-3 pl-4 transition hover:shadow-md ${
                    conflict ? "border-rose-200 bg-rose-50/60" : "border-slate-200/80 bg-white"
                  }`}
                >
                  <span className={`absolute inset-y-0 left-0 w-1 ${conflict ? "bg-rose-500" : t.bar}`} />
                  <div className="w-[68px] shrink-0 text-center">
                    <p className="text-sm font-bold text-slate-900">{hhmm(i.jam_mulai)}</p>
                    <p className="text-[11px] text-slate-400">s.d. {hhmm(i.jam_selesai)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${t.icon}`}>
                        <DoorOpen size={13} />
                      </span>
                      <span className="truncate">{i.ruangan}</span>
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {i.nama} · {i.kelas}
                    </p>
                  </div>
                  {conflict && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-white px-2 py-0.5 text-[10px] font-bold text-rose-600">
                      <AlertTriangle size={11} /> Bentrok
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {menunggu.length > 0 && disetujui.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200/70 bg-amber-50/50 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-700">
              <Clock3 size={12} /> Menunggu persetujuan
            </p>
            <ul className="mt-2 space-y-1">
              {menunggu.map((i) => (
                <li key={i.id} className="text-xs text-slate-600">
                  <b className="text-slate-800">
                    {hhmm(i.jam_mulai)}–{hhmm(i.jam_selesai)}
                  </b>{" "}
                  · {i.ruangan} · {i.nama} ({i.kelas})
                </li>
              ))}
            </ul>
          </div>
        )}

        {bentrok.size > 0 && (
          <p className="mt-3 flex items-start gap-1.5 text-xs font-medium text-rose-600">
            <AlertTriangle size={13} className="mt-0.5 shrink-0" />
            Ada jadwal disetujui yang waktunya bertabrakan di ruangan yang sama (ditandai merah).
          </p>
        )}
      </div>
    </section>
  );
}
