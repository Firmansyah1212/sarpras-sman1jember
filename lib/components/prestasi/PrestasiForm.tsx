"use client";

import { Tanggal } from "@/components/ui/PemilihWaktu";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Save, Trash2, XCircle } from "lucide-react";
import { hapusPrestasi, simpanPrestasi, ubahPrestasi, type PrestasiInput } from "@/lib/actions-prestasi";
import {
  BIDANG_LIST,
  CAPAIAN_GRUP,
  MAX_CAPAIAN,
  MAX_PENYELENGGARA,
  labelCapaian,
  MAX_KELAS,
  MAX_LOMBA,
  MAX_NAMA,
  MAX_NO_SERTIFIKAT,
  TINGKAT_LIST,
  type PrestasiItem,
} from "@/lib/prestasi-config";
import { Panel, inputClass, labelClass, tombolSekunder, tombolUtama } from "@/components/bk/ui";

const p2 = (n: number) => String(n).padStart(2, "0");
const tanggalLokal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};

const KOSONG: PrestasiInput = {
  nama: "",
  kelas: "",
  nama_lomba: "",
  penyelenggara: "",
  bidang: "akademik",
  tingkat: "kabupaten",
  capaian: "",
  tanggal_lomba: "",
  no_sertifikat: "",
  link_sertifikat: "",
};

// Dipakai untuk menambah prestasi baru, atau mengubah (jika `awal` diisi)
export default function PrestasiForm({ awal }: { awal?: PrestasiItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [f, setF] = useState<PrestasiInput>(
    awal
      ? {
          nama: awal.nama,
          kelas: awal.kelas,
          nama_lomba: awal.nama_lomba,
          penyelenggara: awal.penyelenggara ?? "",
          bidang: awal.bidang,
          tingkat: awal.tingkat,
          capaian: labelCapaian(awal.capaian),
          tanggal_lomba: awal.tanggal_lomba,
          no_sertifikat: awal.no_sertifikat ?? "",
          link_sertifikat: awal.link_sertifikat ?? "",
        }
      : KOSONG
  );
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Tanggal bawaan diisi di browser agar tidak berbeda dengan hasil server
  useEffect(() => {
    if (!awal) setF((x) => (x.tanggal_lomba ? x : { ...x, tanggal_lomba: tanggalLokal() }));
  }, [awal]);

  const ubah = (k: keyof PrestasiInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  const kirim = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);
    startTransition(async () => {
      const r = awal ? await ubahPrestasi(awal.id, f) : await simpanPrestasi(f);
      if (!r.success) {
        setStatus({ type: "error", message: r.message });
        return;
      }
      if (awal) {
        router.push("/admin/prestasi/daftar");
        router.refresh();
        return;
      }
      // Data lomba dipertahankan: biasanya beberapa siswa mengikuti lomba yang sama
      setStatus({ type: "success", message: `${r.message} Data lomba dipertahankan jika ada siswa lain dari lomba yang sama.` });
      setF((x) => ({ ...x, nama: "", kelas: "", no_sertifikat: "" }));
      router.refresh();
    });
  };

  const hapus = () => {
    if (!awal || !window.confirm(`Hapus prestasi ${awal.nama} (${awal.nama_lomba})? Tindakan ini tidak bisa dibatalkan.`)) return;
    setStatus(null);
    startTransition(async () => {
      const r = await hapusPrestasi(awal.id);
      if (!r.success) {
        setStatus({ type: "error", message: r.message });
        return;
      }
      router.push("/admin/prestasi/daftar");
      router.refresh();
    });
  };

  return (
    <Panel
      title={awal ? "Ubah prestasi" : "Catat prestasi"}
      description={awal ? "Perbarui data prestasi lalu simpan." : "Isi data siswa dan lomba yang diikuti."}
    >
      <form onSubmit={kirim} className="space-y-6">
        {/* Bidang */}
        <fieldset>
          <legend className={labelClass}>Bidang</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/60 p-1">
            {BIDANG_LIST.map((b) => {
              const aktif = f.bidang === b.value;
              return (
                <button
                  key={b.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setF((x) => ({ ...x, bidang: b.value }))}
                  className={`rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all ${
                    aktif ? "bg-white text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,.12)]" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Siswa */}
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_150px]">
          <div>
            <label htmlFor="nama" className={labelClass}>
              Nama siswa
            </label>
            <input id="nama" required maxLength={MAX_NAMA} value={f.nama} onChange={ubah("nama")} placeholder="Nama lengkap siswa" autoComplete="off" className={inputClass} />
          </div>
          <div>
            <label htmlFor="kelas" className={labelClass}>
              Kelas
            </label>
            <input id="kelas" required maxLength={MAX_KELAS} value={f.kelas} onChange={ubah("kelas")} placeholder="mis. XI IPA 2" autoComplete="off" className={inputClass} />
          </div>
        </div>

        {/* Lomba */}
        <div>
          <label htmlFor="lomba" className={labelClass}>
            Nama lomba
          </label>
          <input id="lomba" required maxLength={MAX_LOMBA} value={f.nama_lomba} onChange={ubah("nama_lomba")} placeholder="mis. Olimpiade Sains Nasional Matematika" autoComplete="off" className={inputClass} />
        </div>

        <div>
          <label htmlFor="penyelenggara" className={labelClass}>
            Penyelenggara
          </label>
          <input id="penyelenggara" required maxLength={MAX_PENYELENGGARA} value={f.penyelenggara} onChange={ubah("penyelenggara")} placeholder="mis. Kemendikbudristek, Dinas Pendidikan Kab. Jember" autoComplete="off" className={inputClass} />
        </div>

        <fieldset>
          <legend className={labelClass}>Tingkat</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TINGKAT_LIST.map((t) => {
              const aktif = f.tingkat === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setF((x) => ({ ...x, tingkat: t.value }))}
                  className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                    aktif
                      ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="capaian" className={labelClass}>
              Capaian
            </label>
            <input
              id="capaian"
              required
              list="daftar-capaian"
              maxLength={MAX_CAPAIAN}
              value={f.capaian}
              onChange={ubah("capaian")}
              placeholder="Pilih atau ketik, mis. Juara 1"
              autoComplete="off"
              className={inputClass}
            />
            <datalist id="daftar-capaian">
              {CAPAIAN_GRUP.flatMap((g) => g.items).map((i) => (
                <option key={i.value} value={i.label} />
              ))}
            </datalist>
            <p className="mt-1.5 text-[11px] text-slate-400">Pilih dari saran, atau ketik sendiri (mis. Juara 4, Best Speaker).</p>
          </div>
          <div>
            <label htmlFor="tanggal" className={labelClass}>
              Tanggal lomba
            </label>
            <Tanggal id="tanggal" required value={f.tanggal_lomba} max={tanggalLokal()} onChange={ubah("tanggal_lomba")} className={inputClass} />
          </div>
        </div>

        {/* Sertifikat */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <p className="text-xs font-semibold text-slate-600">Sertifikat <span className="font-normal text-slate-400">(opsional)</span></p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nosert" className="text-[11px] font-medium text-slate-500">
                Nomor sertifikat
              </label>
              <input id="nosert" maxLength={MAX_NO_SERTIFIKAT} value={f.no_sertifikat} onChange={ubah("no_sertifikat")} placeholder="mis. 123/OSN/2026" autoComplete="off" className={inputClass} />
            </div>
            <div>
              <label htmlFor="link" className="text-[11px] font-medium text-slate-500">
                Link sertifikat
              </label>
              <input id="link" type="url" inputMode="url" value={f.link_sertifikat} onChange={ubah("link_sertifikat")} placeholder="https://drive.google.com/..." autoComplete="off" className={inputClass} />
            </div>
          </div>
        </div>

        {status && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed ${
              status.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {status.type === "success" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
            <span>{status.message}</span>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {awal && (
            <>
              <button type="button" onClick={hapus} disabled={isPending} className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 sm:mr-auto">
                <Trash2 size={15} /> Hapus prestasi
              </button>
              <button type="button" onClick={() => router.push("/admin/prestasi/daftar")} className={tombolSekunder}>
                Batal
              </button>
            </>
          )}
          <button type="submit" disabled={isPending} className={`${tombolUtama} sm:min-w-[11rem]`}>
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {isPending ? "Menyimpan..." : awal ? "Simpan perubahan" : "Simpan prestasi"}
          </button>
        </div>
      </form>
    </Panel>
  );
}
