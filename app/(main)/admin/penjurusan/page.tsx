import { requireAdminPage } from "@/lib/inventaris";
import { ambilStatistikPenjurusan } from "@/lib/actions-penjurusan";
import PenjurusanAdmin from "@/components/jurusan/PenjurusanAdmin";

export const dynamic = "force-dynamic";

export default async function PenjurusanAdminPage() {
  await requireAdminPage("/admin/penjurusan");
  const s = await ambilStatistikPenjurusan();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Penjurusan Kelas XI</h1>
        <p className="mt-1 text-sm text-slate-600">
          Siswa kelas X mengecek jurusannya di halaman <b>Cek Jurusan</b> dengan NIS dan tanggal lahir. Data diisi dari Excel atau JSON di sini.
        </p>
      </div>
      <PenjurusanAdmin total={s.total} perJurusan={s.perJurusan} galatAwal={s.error} />
    </div>
  );
}
