import { ClipboardCheck, Clock3, Inbox, XCircle } from "lucide-react";
import { requireAdminPage } from "@/lib/inventaris";
import { getKurasiList } from "@/lib/kurasi";
import KurasiAdminList from "@/components/kurasi/KurasiAdminList";
import StatsCard from "@/components/StatsCard";
import SetupNotice from "@/components/inventaris/SetupNotice";

export const dynamic = "force-dynamic";

export default async function AdminKurasiPage() {
  await requireAdminPage();
  const { data, error } = await getKurasiList();

  const count = (s: string) => data.filter((i) => i.status === s).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Admin</p>
        <h1 className="text-lg font-bold tracking-tight text-[#14213d]">Data Kurasi Prestasi</h1>
        <p className="mt-0.5 text-xs text-slate-500">Pengajuan kurasi prestasi dari siswa.</p>
      </div>

      {error ? (
        <div className="space-y-2">
          <SetupNotice error={error} />
          <p className="text-xs text-slate-500">
            Untuk fitur ini jalankan file <code className="rounded bg-slate-100 px-1">supabase/kurasi.sql</code>.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard title="Pengajuan Baru" value={count("baru")} icon={<Inbox size={20} />} theme="blue" />
            <StatsCard title="Diproses" value={count("diproses")} icon={<Clock3 size={20} />} theme="amber" />
            <StatsCard title="Diterima" value={count("diterima")} icon={<ClipboardCheck size={20} />} theme="emerald" />
            <StatsCard title="Ditolak" value={count("ditolak")} icon={<XCircle size={20} />} theme="rose" />
          </div>
          <KurasiAdminList items={data} />
        </>
      )}
    </div>
  );
}
