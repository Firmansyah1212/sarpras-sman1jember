"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";

// Pemilih tanggal, jam, dan bulan bergaya kaca dengan animasi. Dipakai persis seperti
// <input type="date|time|month">: value/defaultValue berformat "YYYY-MM-DD", "HH:MM", "YYYY-MM",
// onChange menerima e.target.value, dan formulir (name, required) tetap bekerja.

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const dua = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${dua(m + 1)}-${dua(d)}`;
const hariDalam = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

function urai(v: string | undefined): { y: number; m: number; d: number } | null {
  const k = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(v ?? "");
  if (!k) return null;
  return { y: +k[1], m: +k[2] - 1, d: k[3] ? +k[3] : 1 };
}
function hariIni() {
  const n = new Date();
  return { y: n.getFullYear(), m: n.getMonth(), d: n.getDate() };
}

type Dasar = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "type" | "value" | "defaultValue" | "min" | "max"> & {
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
};

/* ---------- Panel mengambang (portal) ---------- */

function Panel({ jangkar, tutup, lebar, label, children, onKeyDown }: { jangkar: RefObject<HTMLElement | null>; tutup: (kembali: boolean) => void; lebar: number; label: string; children: ReactNode; onKeyDown?: (e: ReactKeyboardEvent) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ kiri: number; atas?: number; bawah?: number } | null>(null);

  const hitung = () => {
    const a = jangkar.current;
    const p = ref.current;
    if (!a || !p) return;
    const r = a.getBoundingClientRect();
    const tinggi = p.offsetHeight;
    const naik = r.bottom + tinggi + 14 > window.innerHeight && r.top > window.innerHeight - r.bottom;
    const kiri = Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - lebar - 8));
    setPos(naik ? { kiri, bawah: window.innerHeight - r.top + 6 } : { kiri, atas: r.bottom + 6 });
  };

  useLayoutEffect(() => {
    hitung();
    const ulang = () => hitung();
    window.addEventListener("resize", ulang);
    window.addEventListener("scroll", ulang, true);
    return () => {
      window.removeEventListener("resize", ulang);
      window.removeEventListener("scroll", ulang, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const luar = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || jangkar.current?.contains(t)) return;
      tutup(false);
    };
    document.addEventListener("mousedown", luar);
    document.addEventListener("touchstart", luar);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("touchstart", luar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); tutup(true); return; }
        if (e.key === "Tab") { tutup(false); return; }
        onKeyDown?.(e);
      }}
      style={{ position: "fixed", left: pos?.kiri ?? 0, top: pos?.atas, bottom: pos?.bawah, width: lebar, visibility: pos ? "visible" : "hidden" }}
      className={`sel-panel z-[300] max-w-[calc(100vw-16px)] rounded-3xl border border-white/80 bg-white/95 p-3 shadow-[0_28px_70px_-20px_rgba(6,15,51,.5)] ring-1 ring-[#091a50]/10 outline-none backdrop-blur-xl ${pos?.bawah !== undefined ? "sel-naik" : ""}`}
    >
      {children}
    </div>,
    document.body,
  );
}

/* ---------- Dasar bersama: pemicu + input tersembunyi + panel ---------- */

function useNilai(value: string | undefined, defaultValue: string | undefined, name: string | undefined, id: string | undefined, onChange: Dasar["onChange"]) {
  const [dalam, setDalam] = useState(defaultValue ?? "");
  const sekarang = value !== undefined ? value : dalam;
  const ubah = (v: string) => {
    if (value === undefined) setDalam(v);
    onChange?.({ target: { value: v, name: name ?? "", id: id ?? "" }, currentTarget: { value: v, name: name ?? "" }, type: "change" } as unknown as ChangeEvent<HTMLInputElement>);
  };
  return [sekarang, ubah] as const;
}

function Rangka({ id, name, required, disabled, className = "", title, ariaLabel, nilai, teks, kosong, ikon, buka, setBuka, tombol, children }: {
  id?: string; name?: string; required?: boolean; disabled?: boolean; className?: string; title?: string; ariaLabel?: string;
  nilai: string; teks: string; kosong: string; ikon: ReactNode; buka: boolean; setBuka: (b: boolean) => void; tombol: RefObject<HTMLButtonElement | null>; children: ReactNode;
}) {
  return (
    <>
      <button
        ref={tombol}
        type="button"
        id={id}
        title={title}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={buka}
        disabled={disabled}
        onClick={() => setBuka(!buka)}
        onKeyDown={(e) => { if (!buka && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) { e.preventDefault(); setBuka(true); } }}
        className={`sel-trigger relative block cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <span className={`block truncate pr-6 ${nilai ? "" : "text-slate-400"}`}>{nilai ? teks : kosong}</span>
        <span aria-hidden className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors ${buka ? "text-blue-600" : "text-slate-400"}`}>{ikon}</span>
      </button>
      <input
        tabIndex={-1}
        aria-hidden
        name={name}
        required={required}
        disabled={disabled}
        value={nilai}
        onChange={() => {}}
        onFocus={() => tombol.current?.focus()}
        style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 1, opacity: 0, pointerEvents: "none", padding: 0, border: 0 }}
      />
      {buka && children}
    </>
  );
}

const tombolNav = "flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-30 disabled:hover:bg-transparent";
const tombolAksi = "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-35";

/* ---------- Tanggal & Bulan ---------- */

function Kalender({ jenis, nilai, min, max, wajib, pilih, tutup, jangkar, label }: {
  jenis: "tanggal" | "bulan"; nilai: string; min?: string; max?: string; wajib?: boolean; pilih: (v: string) => void; tutup: (kembali: boolean) => void; jangkar: RefObject<HTMLElement | null>; label: string;
}) {
  const nowD = hariIni();
  const terpilih = urai(nilai);
  const awal = terpilih ?? nowD;
  const [y, setY] = useState(awal.y);
  const [m, setM] = useState(awal.m);
  const [mode, setMode] = useState<"hari" | "bulan">(jenis === "bulan" ? "bulan" : "hari");
  const [fokus, setFokus] = useState(iso(awal.y, awal.m, Math.min(awal.d, hariDalam(awal.y, awal.m))));
  const [arah, setArah] = useState(0);

  const dalamBatas = (s: string) => (!min || s >= min) && (!max || s <= max);
  const bulanDalamBatas = (yy: number, mm: number) =>
    (!min || iso(yy, mm, hariDalam(yy, mm)) >= min.slice(0, 10)) && (!max || iso(yy, mm, 1) <= max.slice(0, 10));

  const geserBulan = (n: number) => {
    const t = new Date(y, m + n, 1);
    setArah(n);
    setY(t.getFullYear());
    setM(t.getMonth());
  };

  const pilihHari = (s: string) => {
    if (!dalamBatas(s)) return;
    pilih(s);
    tutup(true);
  };
  const pilihBulan = (mm: number) => {
    if (jenis === "bulan") {
      pilih(`${y}-${dua(mm + 1)}`);
      tutup(true);
    } else {
      setM(mm);
      setMode("hari");
      setFokus(iso(y, mm, 1));
    }
  };

  const tekan = (e: ReactKeyboardEvent) => {
    if (mode !== "hari") return;
    const f = urai(fokus)!;
    let t: Date | null = null;
    if (e.key === "ArrowLeft") t = new Date(f.y, f.m, f.d - 1);
    else if (e.key === "ArrowRight") t = new Date(f.y, f.m, f.d + 1);
    else if (e.key === "ArrowUp") t = new Date(f.y, f.m, f.d - 7);
    else if (e.key === "ArrowDown") t = new Date(f.y, f.m, f.d + 7);
    else if (e.key === "PageUp") t = new Date(f.y, f.m - 1, f.d);
    else if (e.key === "PageDown") t = new Date(f.y, f.m + 1, f.d);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilihHari(fokus); return; }
    if (t) {
      e.preventDefault();
      setFokus(iso(t.getFullYear(), t.getMonth(), t.getDate()));
      setY(t.getFullYear());
      setM(t.getMonth());
    }
  };

  const kosongAwal = (new Date(y, m, 1).getDay() + 6) % 7;
  const jumlah = hariDalam(y, m);
  const sel = Array.from({ length: kosongAwal }, () => null as number | null).concat(Array.from({ length: jumlah }, (_, i) => i + 1));
  const hariIniIso = iso(nowD.y, nowD.m, nowD.d);
  const bulanIniOk = jenis === "bulan" ? bulanDalamBatas(nowD.y, nowD.m) : dalamBatas(hariIniIso);

  return (
    <Panel jangkar={jangkar} tutup={tutup} lebar={jenis === "bulan" ? 288 : 320} label={label} onKeyDown={tekan}>
      <div className="mb-2 flex items-center justify-between gap-1">
        <button type="button" aria-label={mode === "bulan" ? "Tahun sebelumnya" : "Bulan sebelumnya"} className={tombolNav} onClick={() => (mode === "bulan" ? setY(y - 1) : geserBulan(-1))}>
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          disabled={jenis === "bulan"}
          onClick={() => setMode(mode === "hari" ? "bulan" : "hari")}
          className="rounded-xl px-3 py-1.5 text-sm font-bold text-slate-900 transition hover:bg-blue-50 disabled:hover:bg-transparent"
          aria-live="polite"
        >
          {mode === "bulan" ? y : `${BULAN[m]} ${y}`}
        </button>
        <button type="button" aria-label={mode === "bulan" ? "Tahun berikutnya" : "Bulan berikutnya"} className={tombolNav} onClick={() => (mode === "bulan" ? setY(y + 1) : geserBulan(1))}>
          <ChevronRight size={18} />
        </button>
      </div>

      {mode === "bulan" ? (
        <div key={`b${y}`} className="kal-geser grid grid-cols-3 gap-1.5 py-1">
          {BULAN_PENDEK.map((nama, i) => {
            const ada = terpilih && terpilih.y === y && terpilih.m === i;
            const ini = nowD.y === y && nowD.m === i;
            const ok = bulanDalamBatas(y, i);
            return (
              <button
                key={nama}
                type="button"
                disabled={!ok}
                onClick={() => pilihBulan(i)}
                className={`h-11 rounded-2xl text-sm font-semibold transition disabled:cursor-not-allowed disabled:text-slate-300 ${
                  ada ? "bg-blue-600 text-white shadow-[0_10px_20px_-10px_rgba(0,56,243,.8)]" : ini ? "bg-blue-50 text-blue-700 hover:bg-blue-100" : "text-slate-700 hover:bg-blue-50"
                }`}
              >
                {nama}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
            {HARI.map((h) => (
              <span key={h} className="py-1.5">{h}</span>
            ))}
          </div>
          <div key={`${y}-${m}`} className={`grid grid-cols-7 gap-y-0.5 ${arah === 0 ? "" : arah > 0 ? "kal-geser" : "kal-geser-balik"}`} role="grid">
            {sel.map((d, i) => {
              if (d === null) return <span key={`k${i}`} />;
              const s = iso(y, m, d);
              const ada = nilai.slice(0, 10) === s;
              const ini = s === hariIniIso;
              const ok = dalamBatas(s);
              const disorot = s === fokus;
              return (
                <button
                  key={s}
                  type="button"
                  role="gridcell"
                  disabled={!ok}
                  aria-selected={ada}
                  aria-current={ini ? "date" : undefined}
                  onClick={() => pilihHari(s)}
                  onMouseEnter={() => setFokus(s)}
                  className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-sm tabular-nums transition disabled:cursor-not-allowed disabled:text-slate-300 ${
                    ada
                      ? "bg-blue-600 font-bold text-white shadow-[0_10px_20px_-10px_rgba(0,56,243,.85)]"
                      : ini
                        ? "bg-blue-50 font-bold text-blue-700 ring-1 ring-blue-200"
                        : "font-medium text-slate-700 hover:bg-blue-50"
                  } ${disorot && !ada && ok ? "bg-blue-50" : ""}`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
        {!wajib && nilai ? (
          <button type="button" className={`${tombolAksi} text-slate-500 hover:bg-slate-100`} onClick={() => { pilih(""); tutup(true); }}>
            Hapus
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          disabled={!bulanIniOk}
          className={`${tombolAksi} text-blue-700 hover:bg-blue-50`}
          onClick={() => (jenis === "bulan" ? (pilih(`${nowD.y}-${dua(nowD.m + 1)}`), tutup(true)) : pilihHari(hariIniIso))}
        >
          {jenis === "bulan" ? "Bulan ini" : "Hari ini"}
        </button>
      </div>
    </Panel>
  );
}

function KotakKalender({ jenis, ...p }: Dasar & { jenis: "tanggal" | "bulan" }) {
  const [nilai, ubah] = useNilai(p.value, p.defaultValue, p.name, p.id, p.onChange);
  const [buka, setBuka] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  const u = urai(nilai);
  const teks = !u ? "" : jenis === "bulan" ? `${BULAN[u.m]} ${u.y}` : `${u.d} ${BULAN[u.m]} ${u.y}`;
  const tutup = (kembali: boolean) => {
    setBuka(false);
    if (kembali) tombol.current?.focus();
  };
  return (
    <Rangka
      id={p.id} name={p.name} required={p.required} disabled={p.disabled} className={p.className} title={p.title} ariaLabel={p["aria-label"]}
      nilai={nilai} teks={teks} kosong={jenis === "bulan" ? "Pilih bulan" : "Pilih tanggal"} ikon={<CalendarDays size={17} />}
      buka={buka} setBuka={setBuka} tombol={tombol}
    >
      <Kalender jenis={jenis} nilai={nilai} min={p.min} max={p.max} wajib={p.required} pilih={ubah} tutup={tutup} jangkar={tombol} label={jenis === "bulan" ? "Pilih bulan" : "Pilih tanggal"} />
    </Rangka>
  );
}

export function Tanggal(props: Dasar) {
  return <KotakKalender jenis="tanggal" {...props} />;
}
export function Bulan(props: Dasar) {
  return <KotakKalender jenis="bulan" {...props} />;
}

/* ---------- Jam ---------- */

function RodaJam({ nilai, min, max, wajib, pilih, tutup, jangkar }: { nilai: string; min?: string; max?: string; wajib?: boolean; pilih: (v: string) => void; tutup: (kembali: boolean) => void; jangkar: RefObject<HTMLElement | null> }) {
  const [jj, mm] = /^(\d{2}):(\d{2})/.test(nilai) ? [Number(nilai.slice(0, 2)), Number(nilai.slice(3, 5))] : [null, null];
  const refJam = useRef<HTMLDivElement>(null);
  const refMenit = useRef<HTMLDivElement>(null);
  const awal = useRef(true);
  const minJ = /^\d{2}:\d{2}/.test(min ?? "") ? Number(min!.slice(0, 2)) : -1;
  const minM = /^\d{2}:\d{2}/.test(min ?? "") ? Number(min!.slice(3, 5)) : -1;
  const maxJ = /^\d{2}:\d{2}/.test(max ?? "") ? Number(max!.slice(0, 2)) : 99;
  const maxM = /^\d{2}:\d{2}/.test(max ?? "") ? Number(max!.slice(3, 5)) : 99;
  const ok = (h: number, m: number) => (h > minJ || (h === minJ && m >= minM)) && (h < maxJ || (h === maxJ && m <= maxM));

  useEffect(() => {
    const gulir = (box: HTMLDivElement | null, i: number | null) => {
      if (!box || i === null) return;
      const el = box.querySelector<HTMLElement>(`[data-i="${i}"]`);
      if (el) box.scrollTo({ top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2, behavior: awal.current ? "auto" : "smooth" });
    };
    gulir(refJam.current, jj);
    gulir(refMenit.current, mm);
    awal.current = false;
  }, [jj, mm]);

  const set = (h: number, m: number) => pilih(`${dua(h)}:${dua(m)}`);
  const baseH = jj ?? Math.max(0, minJ);
  const baseM = mm ?? 0;

  const tekan = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const d = e.key === "ArrowUp" ? -1 : 1;
      set(((baseH + d) % 24 + 24) % 24, baseM);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const d = e.key === "ArrowLeft" ? -5 : 5;
      set(baseH, ((baseM + d) % 60 + 60) % 60);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (jj === null) set(baseH, baseM);
      tutup(true);
    }
  };

  const kolom = (judul: string, ref: RefObject<HTMLDivElement | null>, jumlah: number, aktif: number | null, klik: (i: number) => void, boleh: (i: number) => boolean) => (
    <div className="min-w-0 flex-1">
      <p className="pb-1.5 text-center text-[11px] font-semibold text-slate-400">{judul}</p>
      <div ref={ref} className="relative h-52 snap-y overflow-y-auto overscroll-contain rounded-2xl bg-slate-50/80 p-1.5" role="listbox" aria-label={judul}>
        {Array.from({ length: jumlah }, (_, i) => (
          <button
            key={i}
            type="button"
            role="option"
            data-i={i}
            aria-selected={aktif === i}
            disabled={!boleh(i)}
            onClick={() => klik(i)}
            className={`mb-0.5 flex h-9 w-full snap-center items-center justify-center rounded-xl text-sm tabular-nums transition disabled:cursor-not-allowed disabled:text-slate-300 ${
              aktif === i ? "bg-blue-600 font-bold text-white shadow-[0_10px_20px_-10px_rgba(0,56,243,.85)]" : "font-medium text-slate-700 hover:bg-white"
            }`}
          >
            {dua(i)}
          </button>
        ))}
        <div className="h-24" aria-hidden />
      </div>
    </div>
  );

  const sekarang = () => {
    const n = new Date();
    return [n.getHours(), n.getMinutes()] as const;
  };

  return (
    <Panel jangkar={jangkar} tutup={tutup} lebar={248} label="Pilih jam" onKeyDown={tekan}>
      <div className="flex items-stretch gap-2">
        {kolom("Jam", refJam, 24, jj, (i) => set(i, ok(i, baseM) ? baseM : (i === minJ ? minM : 0)), (i) => ok(i, 59) || ok(i, 0))}
        {kolom("Menit", refMenit, 60, mm, (i) => set(baseH, i), (i) => ok(baseH, i))}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2">
        {!wajib && nilai ? (
          <button type="button" className={`${tombolAksi} text-slate-500 hover:bg-slate-100`} onClick={() => { pilih(""); tutup(true); }}>Hapus</button>
        ) : (
          <button type="button" className={`${tombolAksi} text-slate-500 hover:bg-slate-100`} onClick={() => { const [h, m] = sekarang(); if (ok(h, m)) set(h, m); }}>Sekarang</button>
        )}
        <button type="button" className={`${tombolAksi} bg-blue-600 text-white hover:bg-blue-700`} onClick={() => { if (jj === null) set(baseH, baseM); tutup(true); }}>Selesai</button>
      </div>
    </Panel>
  );
}

export function Jam(p: Dasar) {
  const [nilai, ubah] = useNilai(p.value, p.defaultValue, p.name, p.id, p.onChange);
  const [buka, setBuka] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  const tutup = (kembali: boolean) => {
    setBuka(false);
    if (kembali) tombol.current?.focus();
  };
  return (
    <Rangka
      id={p.id} name={p.name} required={p.required} disabled={p.disabled} className={p.className} title={p.title} ariaLabel={p["aria-label"]}
      nilai={nilai} teks={nilai.slice(0, 5)} kosong="--:--" ikon={<Clock3 size={17} />} buka={buka} setBuka={setBuka} tombol={tombol}
    >
      <RodaJam nilai={nilai} min={p.min} max={p.max} wajib={p.required} pilih={ubah} tutup={tutup} jangkar={tombol} />
    </Rangka>
  );
}
