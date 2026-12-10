import Link from "next/link";
import { CalendarCheck, CalendarClock, CalendarOff } from "lucide-react";
import { cardThemes } from "./cardThemes";
import type { JadwalPenggunaanData } from "@/lib/jadwal";
import JadwalRow from "./JadwalRow";
import CekJadwalTanggal from "./CekJadwalTanggal";

export default function JadwalPenggunaan({ data }: { data: JadwalPenggunaanData }) {
  const hari = cardThemes.emerald;
  const depan = cardThemes.blue;
  const berlangsung = data.hariIni.filter((i) => i.status === "berlangsung").length;
  const sisaMendatang = data.mendatangTotal - data.mendatang.reduce((n, g) => n + g.items.length, 0);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Jadwal</p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-[#14213d]">Penggunaan sarana dan prasarana</h2>
        </div>
        <Link href="/daftar" className="shrink-0 text-[11px] font-semibold text-blue-600 hover:underline">
          Lihat semua
        </Link>
      </div>

      {data.error && (
        <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Jadwal belum dapat dimuat saat ini.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ===== Hari ini ===== */}
        <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br via-white to-white p-5 sm:p-6 ${hari.card}`}>
          <span className={`absolute inset-x-6 top-0 h-[3px] rounded-b-full ${hari.bar}`} />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={`rounded-xl p-2.5 ${hari.icon}`}>
                <CalendarCheck size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-[#14213d]">Digunakan hari ini</p>
                <p className="text-xs text-slate-500">{data.todayLabel}</p>
              </div>
            </div>
            {data.hariIni.length > 0 && (
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${hari.chip}`}>
                {data.hariIni.length} jadwal
                {berlangsung > 0 ? ` · ${berlangsung} berlangsung` : ""}
              </span>
            )}
          </div>

          {data.hariIni.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center">
              <CalendarOff size={26} className="text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-600">Tidak ada penggunaan hari ini</p>
              <p className="mt-0.5 text-xs text-slate-400">Belum ada peminjaman yang disetujui untuk hari ini.</p>
            </div>
          ) : (
            <ul className="mt-5 space-y-2">
              {data.hariIni.map((item) => (
                <JadwalRow key={item.id} item={item} showStatus />
              ))}
            </ul>
          )}
        </div>

        {/* ===== Akan datang ===== */}
        <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br via-white to-white p-5 sm:p-6 ${depan.card}`}>
          <span className={`absolute inset-x-6 top-0 h-[3px] rounded-b-full ${depan.bar}`} />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={`rounded-xl p-2.5 ${depan.icon}`}>
                <CalendarClock size={18} />
              </span>
              <div>
                <p className="text-sm font-bold text-[#14213d]">Jadwal akan datang</p>
                <p className="text-xs text-slate-500">Peminjaman yang sudah disetujui</p>
              </div>
            </div>
            {data.mendatangTotal > 0 && (
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${depan.chip}`}>
                {data.mendatangTotal} jadwal
              </span>
            )}
          </div>

          {data.mendatang.length === 0 ? (
            <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center">
              <CalendarOff size={26} className="text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-600">Belum ada jadwal mendatang</p>
              <p className="mt-0.5 text-xs text-slate-400">Jadwal muncul setelah peminjaman disetujui.</p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {data.mendatang.map((g) => (
                <div key={g.tanggal}>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-blue-600/80">{g.label}</p>
                  <ul className="space-y-2">
                    {g.items.map((item) => (
                      <JadwalRow key={item.id} item={item} showStatus={false} />
                    ))}
                  </ul>
                </div>
              ))}
              {sisaMendatang > 0 && (
                <Link href="/daftar" className="block text-center text-xs font-semibold text-blue-600 hover:underline">
                  + {sisaMendatang} jadwal lainnya
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <CekJadwalTanggal today={data.today} />
    </section>
  );
}
