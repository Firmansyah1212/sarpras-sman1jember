import CekJurusan from "@/components/jurusan/CekJurusan";

export const dynamic = "force-dynamic";

export const metadata = { title: "Cek Jurusan Kelas XI" };

export default function JurusanPage() {
  return (
    <div className="space-y-8 pb-8">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Cek Jurusan Kelas XI</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Masukkan NIS dan tanggal lahir untuk melihat jurusan yang kamu dapat di kelas XI.
        </p>
      </div>
      <CekJurusan />
    </div>
  );
}
