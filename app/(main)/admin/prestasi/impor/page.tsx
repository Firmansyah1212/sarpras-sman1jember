import { requirePrestasiPage } from "@/lib/prestasi-auth";
import PrestasiHeader from "@/components/prestasi/PrestasiHeader";
import PrestasiAkses from "@/components/prestasi/PrestasiAkses";
import PrestasiImpor from "@/components/prestasi/PrestasiImpor";

export const dynamic = "force-dynamic";

export default async function PrestasiImporPage() {
  const akses = await requirePrestasiPage("/admin/prestasi/impor");
  if (akses.status !== "ok") return <PrestasiAkses akses={akses} />;

  return (
    <div className="space-y-6">
      <PrestasiHeader title="Impor Prestasi" subtitle="Masukkan banyak prestasi sekaligus dari Excel atau CSV, lengkap dengan pratinjau sebelum disimpan." />
      <PrestasiImpor />
    </div>
  );
}
