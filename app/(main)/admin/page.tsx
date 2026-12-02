import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

import { getSemuaPeminjaman } from "@/lib/actions";
import AdminTable from "@/components/AdminTable";
import LogoutButton from "@/components/LogoutButton";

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
      {/* Tombol aksi */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <a
          href="/api/download-proposal"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 sm:w-auto"
        >
          <Download size={16} />
          Download Semua Proposal
        </a>

        <LogoutButton />
      </div>

      {/* Tabel */}
      <AdminTable data={data} />
    </div>
  );
}