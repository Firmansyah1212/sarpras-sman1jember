import { notFound } from "next/navigation";
import { requirePrestasiPage } from "@/lib/prestasi-auth";
import { getPrestasiById } from "@/lib/prestasi";
import PrestasiHeader from "@/components/prestasi/PrestasiHeader";
import PrestasiAkses from "@/components/prestasi/PrestasiAkses";
import PrestasiForm from "@/components/prestasi/PrestasiForm";

export const dynamic = "force-dynamic";

export default async function UbahPrestasiPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const { id } = await params;
  const akses = await requirePrestasiPage(`/admin/prestasi/ubah/${id}`);
  if (akses.status !== "ok") return <PrestasiAkses akses={akses} />;

  const data = await getPrestasiById(id);
  if (!data) return notFound();

  return (
    <div className="space-y-6">
      <PrestasiHeader title="Ubah Prestasi" subtitle="Perbarui data prestasi, lalu simpan." />
      <div className="mx-auto max-w-2xl">
        <PrestasiForm awal={data} />
      </div>
    </div>
  );
}
