import type { Metadata } from "next";
import { getDataLobi } from "@/lib/actions-lobi";
import LobiDisplay from "@/components/lobi/LobiDisplay";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Layar Lobi · Jadwal Ruangan",
  robots: { index: false, follow: false },
};

// Halaman layar penuh untuk TV di lobi. Tidak memakai menu dan tidak perlu login.
export default async function LobiPage() {
  const data = await getDataLobi();
  return <LobiDisplay initial={data} />;
}
