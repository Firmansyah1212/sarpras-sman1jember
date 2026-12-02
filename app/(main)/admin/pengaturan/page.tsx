import { redirect } from "next/navigation";
import { Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getPengaturan } from "@/lib/pengaturan";
import PengaturanForm from "@/components/admin/PengaturanForm";

export const dynamic = "force-dynamic";

export default async function PengaturanPage() {
  // Khusus admin: wajib login
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const pengaturan = await getPengaturan();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
          <Settings size={20} />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">Admin</p>
          <h1 className="text-lg font-bold tracking-tight text-[#14213d]">Pengaturan Sekolah</h1>
        </div>
      </div>

      <PengaturanForm initial={pengaturan} />
    </div>
  );
}
