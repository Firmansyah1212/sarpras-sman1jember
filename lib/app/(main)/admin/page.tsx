import { redirect } from "next/navigation";
import { getPeran, halamanKhusus } from "@/lib/admin-auth";

import { getSemuaPeminjaman } from "@/lib/actions";
import AdminTable from "@/components/AdminTable";
import LogoutButton from "@/components/LogoutButton";
import DownloadProposalButton from "@/components/DownloadProposalButton";

export default async function AdminPage() {
  const { user, peran } = await getPeran();

  if (!user) {
    redirect("/admin/login");
  }

  // Akun BK hanya boleh memakai panel BK
  const khusus = halamanKhusus(peran);
  if (khusus) {
    redirect(khusus);
  }

  const data = await getSemuaPeminjaman();

  return (
    <div className="space-y-7">
      {/* Judul halaman ala "large title", tombol aksi di kanan */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-600">Admin</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Panel Admin</h1>
          <p className="mt-1.5 text-sm text-slate-500">Kelola dan tinjau seluruh pengajuan peminjaman sarana dan prasarana.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <DownloadProposalButton />
          <LogoutButton />
        </div>
      </div>

      <AdminTable data={data} />
    </div>
  );
}
