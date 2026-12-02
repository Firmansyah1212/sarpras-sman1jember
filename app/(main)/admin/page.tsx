import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import { getSemuaPeminjaman } from "@/lib/actions";
import AdminTable from "@/components/AdminTable";
import LogoutButton from "@/components/LogoutButton";
import DownloadProposalButton from "@/components/DownloadProposalButton";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const data = await getSemuaPeminjaman();

  return (
    <div className="space-y-6">
      {/* Header: judul di kiri, tombol aksi di kanan (di HP tersusun atas-bawah) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">
            Admin
          </p>
          <h1 className="text-lg font-bold tracking-tight text-[#14213d]">
            Panel Admin
          </h1>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <DownloadProposalButton />

          <LogoutButton />
        </div>
      </div>

      {/* Statistik, cari & filter, dan tabel */}
      <AdminTable data={data} />
    </div>
  );
}
