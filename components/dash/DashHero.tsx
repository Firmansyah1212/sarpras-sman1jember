import Link from "next/link";
import { ArrowRight, FilePlus2, Sparkles, Trophy } from "lucide-react";
import type { JadwalItem, JadwalPenggunaanData } from "@/lib/jadwal";

function StatusDot({ status }: { status: JadwalItem["status"] }) {
  if (status === "berlangsung") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Berlangsung
      </span>
    );
  }
  return (
    <span className="shrink-0 text-[11px] font-medium text-slate-400">
      {status === "selesai" ? "Selesai" : "Akan datang"}
    </span>
  );
}

export default function DashHero({
  namaSekolah,
  jadwal,
}: {
  namaSekolah: string;
  tahunPelajaran?: string; // tidak ditampilkan di hero: sudah ada di header
  jadwal: JadwalPenggunaanData;
}) {
  const hariIni = jadwal.hariIni.slice(0, 3);
  const sisaHariIni = jadwal.hariIni.length - hariIni.length;

  // tiga jadwal terdekat setelah hari ini, dikelompokkan per tanggal (label tanggal tampil sekali)
  const berikutnya: { tanggal: string; label: string; items: JadwalItem[] }[] = [];
  let sisa = 3;
  for (const g of jadwal.mendatang) {
    if (sisa <= 0) break;
    const items = g.items.slice(0, sisa);
    berikutnya.push({ tanggal: g.tanggal, label: g.label, items });
    sisa -= items.length;
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white">
      {/* latar: kisi halus yang memudar + cahaya biru lembut */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,23,42,.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,.05)_1px,transparent_1px)] bg-[size:44px_44px] [-webkit-mask-image:radial-gradient(ellipse_70%_90%_at_100%_0%,black,transparent_70%)] [mask-image:radial-gradient(ellipse_70%_90%_at_100%_0%,black,transparent_70%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-indigo-300/15 blur-3xl" />

      <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-14 lg:p-14">
        {/* ===== Kiri: sapaan ===== */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur">
            <Sparkles size={13} className="text-blue-600" />
            Portal layanan sekolah
          </span>

          <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl">
            Sistem Informasi
            <span className="block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              {namaSekolah}
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600">
            Ajukan peminjaman sarana dan prasarana, kirim prestasimu untuk dikurasi, dan lihat jadwal penggunaan ruangan
            kapan saja, dalam satu tempat.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/pinjam"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700"
            >
              <FilePlus2 size={16} />
              Ajukan Peminjaman
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/kurasi"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Trophy size={16} className="text-amber-500" />
              Ajukan Kurasi Prestasi
            </Link>
          </div>
        </div>

        {/* ===== Kanan: ringkasan hari ini ===== */}
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-[0_24px_60px_rgba(15,23,42,.10)] backdrop-blur sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Hari ini</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{jadwal.todayLabel}</p>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              {jadwal.hariIni.length} jadwal
            </span>
          </div>

          {hariIni.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center">
              <p className="text-sm font-medium text-slate-600">Tidak ada ruangan yang digunakan hari ini</p>
              <p className="mt-0.5 text-xs text-slate-400">Belum ada peminjaman yang disetujui.</p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {hariIni.map((item) => (
                <li key={item.id} className={`flex items-center gap-3 py-3 ${item.status === "selesai" ? "opacity-50" : ""}`}>
                  <p className="w-[118px] shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-slate-900">
                    {item.jam_mulai}
                    <span className="font-normal text-slate-400"> – {item.jam_selesai}</span>
                  </p>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{item.ruangan}</p>
                    {item.kelas && <p className="truncate text-xs text-slate-400">{item.kelas}</p>}
                  </div>
                  <StatusDot status={item.status} />
                </li>
              ))}
              {sisaHariIni > 0 && (
                <li className="pt-3 text-xs font-medium text-slate-400">+ {sisaHariIni} jadwal lainnya hari ini</li>
              )}
            </ul>
          )}

          {berikutnya.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Berikutnya</p>
              <div className="mt-3 space-y-3">
                {berikutnya.map((g) => (
                  <div key={g.tanggal}>
                    <p className="text-xs font-semibold text-blue-600">{g.label}</p>
                    <ul className="mt-1 space-y-1">
                      {g.items.map((item) => (
                        <li key={item.id} className="flex items-baseline gap-3 text-sm">
                          <span className="w-[118px] shrink-0 whitespace-nowrap tabular-nums text-slate-400">
                            {item.jam_mulai} – {item.jam_selesai}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-slate-700">{item.ruangan}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Link href="#jadwal" className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:gap-2.5">
            Buka kalender jadwal <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
