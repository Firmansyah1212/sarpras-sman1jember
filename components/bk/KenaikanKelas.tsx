"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, CheckCircle2, GraduationCap, Loader2, Trash2, XCircle } from "lucide-react";
import Select from "@/components/ui/Select";
import { hapusAlumni, jalankanKenaikan, pratinjauAlumni, pratinjauKenaikan, type PratinjauKenaikan } from "@/lib/actions-bk-tahunan";
import { PILIHAN_TAHUN_ALUMNI } from "@/lib/bk-kenaikan";
import { Panel, tombolSekunder, tombolUtama } from "./ui";

type Notice = { ok: boolean; teks: string } | null;

function Kotak({ judul, angka, tone }: { judul: string; angka: number; tone: string }) {
  return (
    <div className={`rounded-2xl border p-4 ${tone}`}>
      <p className="text-2xl font-bold tabular-nums">{angka.toLocaleString("id-ID")}</p>
      <p className="mt-0.5 text-xs font-medium">{judul}</p>
    </div>
  );
}

export default function KenaikanKelas() {
  const router = useRouter();
  const [sibuk, mulai] = useTransition();
  const [p, setP] = useState<PratinjauKenaikan | null>(null);
  const [setuju, setSetuju] = useState(false);
  const [sisaOk, setSisaOk] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const [tahun, setTahun] = useState("3");
  const [alumni, setAlumni] = useState<number | null>(null);
  const [noticeAlumni, setNoticeAlumni] = useState<Notice>(null);

  const periksa = () =>
    mulai(async () => {
      setNotice(null);
      setSetuju(false);
      setSisaOk(false);
      setP(await pratinjauKenaikan());
    });

  const jalankan = () => {
    if (!p) return;
    if (!window.confirm(`Jalankan kenaikan kelas untuk tahun ajaran ${p.tahunAjaran}? Kelas ${p.naikX + p.naikXI} siswa akan berubah dan ${p.lulus} siswa kelas XII dinonaktifkan. Ini tidak bisa diulang untuk tahun ajaran yang sama.`)) return;
    mulai(async () => {
      const r = await jalankanKenaikan({ izinkanSisa: sisaOk });
      setNotice({ ok: r.success, teks: r.message });
      if (r.success) {
        setP(null);
        router.refresh();
      }
    });
  };

  const periksaAlumni = () =>
    mulai(async () => {
      setNoticeAlumni(null);
      const r = await pratinjauAlumni(Number(tahun));
      if (r.error) setNoticeAlumni({ ok: false, teks: r.error });
      setAlumni(r.error ? null : r.jumlah);
    });

  const hapus = () => {
    if (!alumni) return;
    if (!window.confirm(`Hapus PERMANEN ${alumni} data alumni beserta riwayat keterlambatan dan panggilannya? Tindakan ini tidak bisa dibatalkan.`)) return;
    mulai(async () => {
      const r = await hapusAlumni(Number(tahun));
      setNoticeAlumni({ ok: r.success, teks: r.message });
      if (r.success) {
        setAlumni(null);
        router.refresh();
      }
    });
  };

  const butuhIzin = !!p && (p.butuh > 0 || p.lewati > 0);
  const bisaJalan = !!p && p.boleh && setuju && (!butuhIzin || sisaOk) && !sibuk;

  return (
    <div className="space-y-6">
      <Panel
        title="Kenaikan kelas"
        description="Dijalankan sekali setiap tahun ajaran baru. Kelas X mengikuti data penjurusan, kelas XI naik ke XII, dan kelas XII dinonaktifkan sebagai lulus. Riwayat keterlambatan tetap tersimpan."
        action={
          <button type="button" onClick={periksa} disabled={sibuk} className={tombolSekunder}>
            {sibuk && !p ? <Loader2 size={15} className="animate-spin" /> : <GraduationCap size={15} />} Periksa dulu
          </button>
        }
      >
        {!p && !notice && <p className="text-sm text-slate-500">Tekan <b>Periksa dulu</b> untuk melihat perubahan yang akan terjadi. Belum ada data yang diubah sampai Anda menjalankannya.</p>}

        {notice && (
          <div className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${notice.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
            {notice.ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> : <XCircle size={17} className="mt-0.5 shrink-0" />}
            <span>{notice.teks}</span>
          </div>
        )}

        {p?.error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <XCircle size={17} className="mt-0.5 shrink-0" /> <span>{p.error}</span>
          </div>
        )}

        {p && !p.error && (
          <div className="space-y-5">
            <p className="text-sm font-semibold text-slate-900">Tahun ajaran tujuan: {p.tahunAjaran}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Kotak judul="Kelas X naik ke XI" angka={p.naikX} tone="border-blue-100 bg-blue-50 text-blue-800" />
              <Kotak judul="Kelas XI naik ke XII" angka={p.naikXI} tone="border-violet-100 bg-violet-50 text-violet-800" />
              <Kotak judul="Kelas XII lulus" angka={p.lulus} tone="border-emerald-100 bg-emerald-50 text-emerald-800" />
              <Kotak judul="Tidak berubah" angka={p.butuh + p.lewati} tone={p.butuh + p.lewati ? "border-amber-200 bg-amber-50 text-amber-800" : "border-slate-200 bg-slate-50 text-slate-600"} />
            </div>

            {p.butuh > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={16} /> {p.butuh} siswa kelas X belum punya data penjurusan</p>
                <p className="mt-1 text-xs leading-relaxed">Kelas mereka tidak akan diubah. Lengkapi dulu di menu <b>Penjurusan</b> (admin) lalu periksa lagi, atau ubah manual sesudahnya.</p>
                <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs">
                  {p.contohButuh.slice(0, 8).map((s, i) => <li key={i}>{s.nama} ({s.kelas})</li>)}
                </ul>
                {p.butuh > 8 && <p className="mt-1 text-xs">…dan {p.butuh - 8} lainnya.</p>}
              </div>
            )}

            {p.lewati > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={16} /> {p.lewati} siswa punya nama kelas yang tidak dikenali</p>
                <p className="mt-1 text-xs leading-relaxed">Nama kelas harus diawali X, XI, atau XII (mis. XI IPA 1). Siswa berikut tidak akan diubah.</p>
                <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs">
                  {p.contohLewati.slice(0, 8).map((s, i) => <li key={i}>{s.nama} ({s.kelas || "kelas kosong"})</li>)}
                </ul>
              </div>
            )}

            {p.sudah && (
              <p className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                Sudah dijalankan pada {new Date(p.sudah.waktu).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}: {p.sudah.naik} naik kelas, {p.sudah.lulus} lulus.
              </p>
            )}
            {!p.sudah && p.alasanTidakBoleh && (
              <p className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700"><AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600" />{p.alasanTidakBoleh}</p>
            )}

            {p.boleh && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                {butuhIzin && (
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
                    <input type="checkbox" checked={sisaOk} onChange={(e) => setSisaOk(e.target.checked)} className="mt-0.5 shrink-0" style={{ width: "1rem", padding: 0 }} />
                    <span>Saya paham {p.butuh + p.lewati} siswa di atas tidak akan berubah kelasnya.</span>
                  </label>
                )}
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
                  <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} className="mt-0.5 shrink-0" style={{ width: "1rem", padding: 0 }} />
                  <span>Saya paham kenaikan kelas tidak bisa diulang untuk tahun ajaran {p.tahunAjaran}, dan data siswa sudah saya cek.</span>
                </label>
                <button type="button" onClick={jalankan} disabled={!bisaJalan} className={tombolUtama}>
                  {sibuk ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />} Jalankan kenaikan kelas
                </button>
              </div>
            )}
          </div>
        )}
      </Panel>

      <Panel
        title="Bersihkan data alumni"
        description="Data siswa lulus tidak perlu disimpan selamanya. Hapus permanen data alumni yang sudah lama, termasuk riwayat keterlambatan dan panggilannya. Tentukan lamanya sesuai kebijakan sekolah."
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-56">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Lulus lebih dari</label>
            <Select value={tahun} onChange={(e) => { setTahun(e.target.value); setAlumni(null); }} className="h-11 w-full rounded-xl border border-[#d3dcee] bg-white px-4 text-sm">
              {PILIHAN_TAHUN_ALUMNI.map((t) => <option key={t} value={String(t)}>{t} tahun lalu</option>)}
            </Select>
          </div>
          <button type="button" onClick={periksaAlumni} disabled={sibuk} className={tombolSekunder}>Periksa jumlahnya</button>
        </div>

        {alumni !== null && (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-slate-700"><b className="tabular-nums">{alumni}</b> data alumni memenuhi syarat untuk dihapus.</p>
            {alumni > 0 && (
              <button type="button" onClick={hapus} disabled={sibuk} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60">
                <Trash2 size={16} /> Hapus permanen {alumni} data
              </button>
            )}
          </div>
        )}
        {noticeAlumni && (
          <p className={`mt-4 rounded-xl border p-3.5 text-sm ${noticeAlumni.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>{noticeAlumni.teks}</p>
        )}
        <p className="mt-4 text-[11px] leading-relaxed text-slate-400">Hanya siswa yang dinonaktifkan lewat kenaikan kelas (ada tanggal lulusnya) yang ikut terhitung. Siswa nonaktif lama tanpa tanggal tidak dihapus otomatis.</p>
      </Panel>
    </div>
  );
}
