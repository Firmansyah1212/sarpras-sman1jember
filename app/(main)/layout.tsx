import AppLayout from "@/components/layout/AppLayout";
import { createClient } from "@/lib/supabase/server";
import { getPengaturan } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pengaturan = await getPengaturan();

  // Menu Pengaturan hanya ditampilkan untuk admin (sudah login)
  let isAdmin = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAdmin = Boolean(user);
  } catch {
    isAdmin = false;
  }

  return (
    <AppLayout pengaturan={pengaturan} isAdmin={isAdmin}>
      {children}
    </AppLayout>
  );
}
