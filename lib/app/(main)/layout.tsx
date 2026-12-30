import AppLayout from "@/components/layout/AppLayout";
import { getPeran, halamanKhusus } from "@/lib/admin-auth";
import { getPengaturan } from "@/lib/pengaturan";

export const dynamic = "force-dynamic";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [pengaturan, { peran }] = await Promise.all([getPengaturan(), getPeran()]);

  // Menu admin (inventaris, kurasi, pengaturan) hanya untuk admin.
  // Akun BK hanya melihat menu BK.
  return (
    <AppLayout pengaturan={pengaturan} isAdmin={peran === "admin" || peran === "penuh"} isBk={peran === "bk" || peran === "penuh"}
      isPrestasi={peran === "prestasi" || peran === "penuh"}
      sudahLogin={peran !== "tamu"}
      panelHref={halamanKhusus(peran) ?? "/admin"}
    >
      {children}
    </AppLayout>
  );
}
