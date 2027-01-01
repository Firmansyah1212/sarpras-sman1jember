"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { GraduationCap, Loader2, Lock, Search, X } from "lucide-react";
import Select from "@/components/ui/Select";
import { cekPenjurusan, type CekHasil } from "@/lib/actions-penjurusan";
import type { Jurusan } from "@/lib/penjurusan-config";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

const GAYA: Record<Jurusan, { nama: string; kartu: string; lencana: string }> = {
  HUMANIORA: { nama: "Humaniora", kartu: "from-violet-600 to-indigo-800", lencana: "bg-violet-50 text-violet-700" },
  IPA: { nama: "IPA", kartu: "from-blue-600 to-blue-900", lencana: "bg-blue-50 text-blue-700" },
  IPS: { nama: "IPS", kartu: "from-amber-500 to-orange-700", lencana: "bg-amber-50 text-amber-700" },
  KESEHATAN: { nama: "Kesehatan", kartu: "from-emerald-500 to-teal-800", lencana: "bg-emerald-50 text-emerald-700" },
  TEKNIK: { nama: "Teknik", kartu: "from-slate-600 to-slate-900", lencana: "bg-slate-100 text-slate-700" },
};

const kolom = "h-12 w-full rounded-xl border border-[#d3dcee] bg-white/90 px-4 text-sm";

export default function CekJurusan() {
  const [nis, setNis] = useState("");
  const [hari, setHari] = useState("");
  const [bulan, setBulan] = useState("");
  const [tahun, setTahun] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<CekHasil | null>(null);
  const [sibuk, mulai] = useTransition();
  const tutupRef = useRef<HTMLButtonElement>(null);

  const tahunIni = new Date().getFullYear();
  const daftarTahun = Array.from({ length: 12 }, (_, i) => tahunIni - 12 - i); // 12 sampai 23 tahun lalu

  const tutup = () => {
    setHasil(null);
    setNis("");
    setHari("");
    setBulan("");
    setTahun("");
  };

  useEffect(() => {
    if (hasil?.status !== "ok") return;
    tutupRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    window.addEventListener("keydown", esc);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = lama;
    };
  }, [hasil]);

  const kirim = (e: React.FormEvent) => {
    e.preventDefault();
    setGalat("");
    setHasil(null);
    const n = nis.replace(/\D/g, "");
    if (!n) return setGalat("Isi NIS dengan angka.");
    if (!hari || !bulan || !tahun) return setGalat("Pilih tanggal, bulan, dan tahun lahir.");
    const lahir = `${tahun}-${bulan.padStart(2, "0")}-${hari.padStart(2, "0")}`;
    mulai(async () => {
      const r = await cekPenjurusan(n, lahir);
      if (r.status === "ok") setHasil(r);
      else setGalat(r.message);
    });
  };

  const g = hasil?.status === "ok" && hasil.jurusan ? GAYA[hasil.jurusan] : null;

  return (
    <>
      <form onSubmit={kirim} className="mx-auto w-full max-w-xl space-y-5 rounded-3xl border border-white bg-white/80 p-6 shadow-[0_24px_60px_-28px_rgba(11,27,77,.5)] backdrop-blur-md sm:p-8" noValidate>
        <div>
          <label htmlFor="nis" className="mb-1.5 block text-sm font-semibold text-slate-800">NIS</label>
          <input
            id="nis"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Contoh: 16869"
            value={nis}
            onChange={(e) => setNis(e.target.value.replace(/[^\d]/g, "").slice(0, 20))}
            className={kolom}
          />
        </div>

        <fieldset>
          <legend className="mb-1.5 block text-sm font-semibold text-slate-800">Tanggal lahir</legend>
          <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2.5">
            <Select aria-label="Tanggal lahir" value={hari} onChange={(e) => setHari(e.target.value)} className={kolom}>
              <option value="">Tgl</option>
              {Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1)}>{i + 1}</option>)}
            </Select>
            <Select aria-label="Bulan lahir" value={bulan} onChange={(e) => setBulan(e.target.value)} className={kolom}>
              <option value="">Bulan</option>
              {BULAN.map((b, i) => <option key={b} value={String(i + 1)}>{b}</option>)}
            </Select>
            <Select aria-label="Tahun lahir" value={tahun} onChange={(e) => setTahun(e.target.value)} className={kolom}>
              <option value="">Tahun</option>
              {daftarTahun.map((t) => <option key={t} value={String(t)}>{t}</option>)}
            </Select>
          </div>
        </fieldset>

        {galat && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{galat}</p>
        )}

        <button
          type="submit"
          disabled={sibuk}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(0,56,243,.9)] transition hover:bg-blue-700 disabled:opacity-70"
        >
          {sibuk ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />}
          {sibuk ? "Memeriksa..." : "Cek jurusan"}
        </button>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
          <Lock size={14} className="mt-0.5 shrink-0" />
          Hasil hanya tampil kalau NIS dan tanggal lahir cocok. Setelah beberapa kali salah, pengecekan dikunci sementara.
        </p>
      </form>

      {g && hasil && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Hasil penjurusan">
          <button aria-label="Tutup" tabIndex={-1} onClick={tutup} className="pop-latar absolute inset-0 bg-[#060f33]/60 backdrop-blur-sm" />
          <div className="pop-masuk relative w-full max-w-sm overflow-hidden rounded-[2rem] bg-white shadow-[0_40px_100px_-30px_rgba(6,15,51,.7)]">
            <div className={`relative bg-gradient-to-br ${g.kartu} px-6 pb-14 pt-8 text-center text-white`}>
              <button ref={tutupRef} onClick={tutup} aria-label="Tutup hasil" className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25">
                <X size={18} />
              </button>
              <div className="pop-ikon mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30">
                <GraduationCap size={28} />
              </div>
              <p className="mt-4 text-sm text-white/80">Jurusan kamu di kelas XI</p>
              <p className="pop-judul mt-1 text-4xl font-extrabold tracking-tight">{g.nama}</p>
            </div>
            <div className="-mt-6 rounded-t-[1.6rem] bg-white px-6 pb-6 pt-7 text-center">
              <p className="text-xs text-slate-500">Atas nama</p>
              <p className="mt-1 text-lg font-bold leading-snug text-slate-900">{hasil.nama}</p>
              {hasil.kelasTujuan && (
                <p className={`mx-auto mt-3 inline-block rounded-full px-3.5 py-1.5 text-sm font-semibold ${g.lencana}`}>Kelas {hasil.kelasTujuan}</p>
              )}
              <button onClick={tutup} className="mt-6 h-11 w-full rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-700">
                Selesai
              </button>
              <p className="mt-3 text-[11px] text-slate-400">Data dihapus dari layar setelah ditutup.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
