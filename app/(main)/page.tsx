import { ClipboardList, Clock3, CheckCircle2, XCircle, CalendarDays, DoorOpen, Activity } from "lucide-react";
import StatsCard from "@/components/StatsCard";
import QuickAction from "@/components/QuickAction";
import InfoCard from "@/components/InfoCard";
import JadwalPenggunaan from "@/components/JadwalPenggunaan";
import { cardThemes } from "@/components/cardThemes";
import { getPengaturan } from "@/lib/pengaturan";
import { getJadwalPenggunaan } from "@/lib/jadwal";
import { getSemuaPeminjaman, getPeminjamanHariIni, getJadwalAktif, getRuanganDigunakan } from "@/lib/actions";

export default async function HomePage() {
  const pengaturan = await getPengaturan();
  const data = await getSemuaPeminjaman();
  const total = data.length;
  const menunggu = data.filter((item: any) => item.status === "menunggu").length;
  const disetujui = data.filter((item: any) => item.status === "disetujui").length;
  const ditolak = data.filter((item: any) => item.status === "ditolak").length;
  const hariIni = await getPeminjamanHariIni();
  const jadwalAktif = await getJadwalAktif();
  const ruanganDigunakan = await getRuanganDigunakan();
  const jadwal = await getJadwalPenggunaan();

  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#111d35] px-6 py-8 text-white shadow-xl shadow-slate-900/10 sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-28 -z-10 h-80 w-80 rounded-full border-[44px] border-blue-400/10" />
        <div className="absolute -bottom-36 right-1/4 -z-10 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-blue-200"><Activity size={12} /> Layanan digital sekolah</div>
          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-[1.15]">Selamat datang di <span className="text-blue-300">Sistem Informasi {pengaturan.nama_sekolah}.</span></h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">Satu tempat untuk mengelola peminjaman sarana dan prasarana, inventaris barang, serta pengajuan kurasi prestasi siswa, dengan lebih mudah, tertata, dan transparan.</p>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Ringkasan</p><h2 className="mt-1 text-lg font-bold tracking-tight text-[#14213d]">Statistik peminjaman</h2></div><span className="text-[11px] font-medium text-slate-400">Seluruh pengajuan</span></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard title="Total Pengajuan" value={total} icon={<ClipboardList size={20} />} theme="blue" />
          <StatsCard title="Menunggu Persetujuan" value={menunggu} icon={<Clock3 size={20} />} theme="amber" />
          <StatsCard title="Telah Disetujui" value={disetujui} icon={<CheckCircle2 size={20} />} theme="emerald" />
          <StatsCard title="Ditolak" value={ditolak} icon={<XCircle size={20} />} theme="rose" />
        </div>
      </section>

      <QuickAction />

      <section>
        <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Aktivitas</p><h2 className="mt-1 text-lg font-bold tracking-tight text-[#14213d]">Kondisi peminjaman</h2></div>
        <div className="grid gap-4 lg:grid-cols-3">
          <InfoCard theme="indigo" title="Pengajuan Hari Ini" icon={<CalendarDays size={18} />}>
            <p className="mt-4 text-4xl font-bold tracking-tight text-indigo-950">{hariIni}</p>
            <p className="mt-1 text-[11px] text-slate-400">Permohonan tercatat hari ini</p>
          </InfoCard>

          <InfoCard theme="cyan" title="Jadwal Aktif" icon={<Activity size={18} />}>
            <p className="mt-4 text-4xl font-bold tracking-tight text-cyan-950">{jadwalAktif}</p>
            <p className="mt-1 text-[11px] text-slate-400">Peminjaman yang telah disetujui</p>
          </InfoCard>

          <InfoCard theme="violet" title="Ruangan Digunakan" icon={<DoorOpen size={18} />}>
            {ruanganDigunakan.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">Belum ada ruangan digunakan.</p>
            ) : (
              <ul className="mt-4 flex flex-wrap gap-2">
                {ruanganDigunakan.map((ruangan: string) => (
                  <li key={ruangan} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${cardThemes.violet.chip}`}>{ruangan}</li>
                ))}
              </ul>
            )}
          </InfoCard>
        </div>
      </section>

      <JadwalPenggunaan data={jadwal} />
    </div>
  );
}
