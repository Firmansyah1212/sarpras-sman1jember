import Link from "next/link";
import { ArrowRight, FilePlus2, Trophy } from "lucide-react";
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
    <section className="relative isolate overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgba(6,15,51,.75)]">
      {/* foto sekolah + lapisan biru tua supaya teks tetap terbaca */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero-sekolah.jpg"
        alt=""
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_62%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(6,15,51,.86)_0%,rgba(6,15,51,.72)_100%)] lg:bg-[linear-gradient(90deg,rgba(6,15,51,.94)_0%,rgba(6,15,51,.78)_42%,rgba(6,15,51,.2)_100%)]"
      />

      <div className="grid gap-10 p-7 sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-14 lg:p-16">
        {/* ===== Kiri: sapaan ===== */}
        <div className="text-white">
          <p className="text-sm font-semibold text-[#f3ec9a]">Portal layanan sekolah</p>

          <h1 className="mt-4 text-[2.5rem] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-6xl lg:text-[3.9rem]">
            Sistem Informasi {namaSekolah.replace(/(\S+)\s(\S+)$/, "$1\u00A0$2")}
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80">
            Ajukan peminjaman sarana dan prasarana, kirim prestasimu untuk dikurasi, dan lihat jadwal penggunaan ruangan
            kapan saja, dalam satu tempat.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/pinjam"
              className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-blue-900 shadow-lg shadow-black/20 outline-none transition hover:bg-[#f3ec9a] focus-visible:ring-4 focus-visible:ring-white/40"
            >
              <FilePlus2 size={16} />
              Ajukan Peminjaman
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/kurasi"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white outline-none backdrop-blur transition hover:bg-white/20 focus-visible:ring-4 focus-visible:ring-white/30"
            >
              <Trophy size={16} />
              Ajukan Kurasi Prestasi
            </Link>
          </div>
        </div>

        {/* ===== Kanan: ringkasan hari ini ===== */}
        <div className="rounded-3xl border border-white/60 bg-white/90 p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,.6)] backdrop-blur-xl sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-blue-600">Hari ini</p>
              <p className="mt-0.5 text-base font-bold text-slate-900">{jadwal.todayLabel}</p>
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
              <p className="text-xs font-semibold text-blue-600">Berikutnya</p>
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

          <Link href="#jadwal" className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:gap-2.5 hover:text-blue-800">
            Buka kalender jadwal <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
