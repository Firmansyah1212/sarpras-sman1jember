"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

// Pengganti <select> bawaan browser: daftar pilihan muncul sebagai panel kaca dengan animasi.
// Dipakai persis seperti <select> biasa (<option>, <optgroup>, value, defaultValue, name,
// required, onChange), jadi cukup mengganti nama tag. Formulir tetap bekerja karena ada
// <select> asli yang tersembunyi di dalamnya.

type Pilihan = { jenis: "opsi"; nilai: string; label: string; mati: boolean } | { jenis: "grup"; label: string };

function teks(n: ReactNode): string {
  if (n === null || n === undefined || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(teks).join("");
  if (isValidElement(n)) return teks((n.props as { children?: ReactNode }).children);
  return "";
}

function kumpulkan(children: ReactNode, keluar: Pilihan[]) {
  Children.toArray(children).forEach((c) => {
    if (!isValidElement(c)) return;
    const p = c.props as { value?: unknown; disabled?: boolean; label?: string; children?: ReactNode };
    if (c.type === "option") {
      const label = teks(p.children);
      keluar.push({ jenis: "opsi", nilai: p.value === undefined ? label : String(p.value), label, mati: !!p.disabled });
    } else if (c.type === "optgroup") {
      keluar.push({ jenis: "grup", label: p.label ?? "" });
      kumpulkan(p.children, keluar);
    } else if (c.type === Fragment) {
      kumpulkan(p.children, keluar);
    }
  });
}

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "size" | "multiple"> & {
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
};

const AMBANG_CARI = 12;

export default function Select({
  value,
  defaultValue,
  onChange,
  name,
  id,
  required,
  disabled,
  className = "",
  children,
  "aria-label": ariaLabel,
  title,
}: SelectProps) {
  const daftar = useMemo(() => {
    const k: Pilihan[] = [];
    kumpulkan(children, k);
    return k;
  }, [children]);
  const opsi = daftar.filter((d): d is Extract<Pilihan, { jenis: "opsi" }> => d.jenis === "opsi");

  const [dalam, setDalam] = useState<string>(defaultValue !== undefined ? String(defaultValue) : opsi[0]?.nilai ?? "");
  const sekarang = value !== undefined ? String(value) : dalam;
  const terpilih = opsi.find((o) => o.nilai === sekarang) ?? (value === undefined ? opsi[0] : undefined);

  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState("");
  const [aktif, setAktif] = useState(-1);
  const [pos, setPos] = useState<{ kiri: number; lebar: number; atas?: number; bawah?: number; tinggi: number } | null>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const cariRef = useRef<HTMLInputElement>(null);
  const ketik = useRef({ s: "", t: 0 });
  const bisaCari = opsi.length > AMBANG_CARI;

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return daftar;
    return daftar.filter((d) => d.jenis === "opsi" && d.label.toLowerCase().includes(q));
  }, [daftar, cari]);
  const tampilOpsi = tampil.filter((d): d is Extract<Pilihan, { jenis: "opsi" }> => d.jenis === "opsi");

  const hitungPos = () => {
    const el = tombol.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const ruangBawah = window.innerHeight - r.bottom - 12;
    const ruangAtas = r.top - 12;
    const naik = ruangBawah < 220 && ruangAtas > ruangBawah;
    const lebar = Math.max(r.width, 200);
    const kiri = Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - lebar - 8));
    setPos(
      naik
        ? { kiri, lebar, bawah: window.innerHeight - r.top + 6, tinggi: Math.min(320, ruangAtas - 6) }
        : { kiri, lebar, atas: r.bottom + 6, tinggi: Math.min(320, ruangBawah - 6) },
    );
  };

  useLayoutEffect(() => {
    if (!buka) return;
    hitungPos();
    const ulang = () => hitungPos();
    window.addEventListener("resize", ulang);
    window.addEventListener("scroll", ulang, true);
    return () => {
      window.removeEventListener("resize", ulang);
      window.removeEventListener("scroll", ulang, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka]);

  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || tombol.current?.contains(t)) return;
      setBuka(false);
    };
    document.addEventListener("mousedown", luar);
    document.addEventListener("touchstart", luar);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("touchstart", luar);
    };
  }, [buka]);

  // Saat dibuka: sorot pilihan terpilih dan gulir ke sana.
  useEffect(() => {
    if (!buka) return;
    const i = tampilOpsi.findIndex((o) => o.nilai === sekarang);
    setAktif(i >= 0 ? i : tampilOpsi.findIndex((o) => !o.mati));
    if (bisaCari) cariRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buka]);

  useEffect(() => {
    if (!buka || aktif < 0) return;
    panel.current?.querySelector<HTMLElement>(`[data-idx="${aktif}"]`)?.scrollIntoView({ block: "nearest" });
  }, [aktif, buka]);

  const tutup = (kembali = true) => {
    setBuka(false);
    setCari("");
    if (kembali) tombol.current?.focus();
  };

  const pilih = (nilai: string) => {
    if (value === undefined) setDalam(nilai);
    onChange?.({ target: { value: nilai, name: name ?? "", id: id ?? "" }, currentTarget: { value: nilai, name: name ?? "" }, type: "change" } as unknown as ChangeEvent<HTMLSelectElement>);
    tutup();
  };

  const geser = (arah: 1 | -1) => {
    if (!tampilOpsi.length) return;
    let i = aktif;
    for (let n = 0; n < tampilOpsi.length; n++) {
      i = (i + arah + tampilOpsi.length) % tampilOpsi.length;
      if (!tampilOpsi[i].mati) break;
    }
    setAktif(i);
  };

  const tekan = (e: ReactKeyboardEvent) => {
    if (disabled) return;
    if (!buka) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setBuka(true);
      }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); tutup(); }
    else if (e.key === "Tab") tutup(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); geser(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); geser(-1); }
    else if (e.key === "Home") { e.preventDefault(); setAktif(tampilOpsi.findIndex((o) => !o.mati)); }
    else if (e.key === "End") { e.preventDefault(); setAktif(tampilOpsi.length - 1); }
    else if (e.key === "Enter" || (e.key === " " && !bisaCari)) {
      e.preventDefault();
      const o = tampilOpsi[aktif];
      if (o && !o.mati) pilih(o.nilai);
    } else if (!bisaCari && e.key.length === 1) {
      // ketik huruf untuk melompat
      const now = Date.now();
      ketik.current.s = now - ketik.current.t > 700 ? e.key.toLowerCase() : ketik.current.s + e.key.toLowerCase();
      ketik.current.t = now;
      const i = tampilOpsi.findIndex((o) => !o.mati && o.label.toLowerCase().startsWith(ketik.current.s));
      if (i >= 0) setAktif(i);
    }
  };

  const kosong = terpilih?.nilai === "" && (terpilih.mati || /^pilih\b/i.test(terpilih.label));
  let urut = -1;

  return (
    <>
      <button
        ref={tombol}
        type="button"
        id={id}
        title={title}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={buka}
        disabled={disabled}
        onClick={() => (buka ? tutup(false) : setBuka(true))}
        onKeyDown={tekan}
        className={`sel-trigger relative block cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <span className={`block truncate pr-5 ${kosong ? "text-slate-400" : ""}`}>{terpilih?.label || "\u00a0"}</span>
        <ChevronDown aria-hidden size={16} className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${buka ? "rotate-180 text-blue-600" : ""}`} />
      </button>

      {/* <select> asli yang tersembunyi: supaya FormData, name, dan required tetap bekerja */}
      <select
        tabIndex={-1}
        aria-hidden
        name={name}
        required={required}
        disabled={disabled}
        value={sekarang}
        onChange={() => {}}
        onFocus={() => tombol.current?.focus()}
        style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 1, opacity: 0, pointerEvents: "none", padding: 0, border: 0 }}
      >
        {opsi.map((o) => (
          <option key={o.nilai} value={o.nilai} disabled={o.mati}>
            {o.label}
          </option>
        ))}
      </select>

      {buka && pos && typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panel}
            role="listbox"
            aria-label={ariaLabel}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== "INPUT") e.preventDefault(); }}
            style={{ position: "fixed", left: pos.kiri, width: pos.lebar, top: pos.atas, bottom: pos.bawah, maxHeight: pos.tinggi }}
            className={`sel-panel z-[300] flex flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/95 shadow-[0_28px_70px_-20px_rgba(6,15,51,.5)] ring-1 ring-[#091a50]/10 backdrop-blur-xl ${pos.bawah !== undefined ? "sel-naik" : ""}`}
          >
            {bisaCari && (
              <div className="relative border-b border-slate-100 p-2" onKeyDown={tekan}>
                <Search aria-hidden size={15} className="pointer-events-none absolute left-4.5 top-1/2 -translate-y-1/2 text-slate-400" style={{ left: 18 }} />
                <input
                  ref={cariRef}
                  value={cari}
                  onChange={(e) => { setCari(e.target.value); setAktif(0); }}
                  placeholder="Cari..."
                  aria-label="Cari pilihan"
                  className="!h-9 !rounded-lg !border-slate-200 !py-0 !pl-8 !pr-3 !text-[13px]"
                />
              </div>
            )}
            <div className="overflow-y-auto overscroll-contain p-1.5">
              {tampilOpsi.length === 0 && <p className="px-3 py-6 text-center text-xs text-slate-400">Tidak ada pilihan yang cocok</p>}
              {tampil.map((d, k) => {
                if (d.jenis === "grup") {
                  return (
                    <p key={`g${k}`} className="px-3 pb-1 pt-2.5 text-[11px] font-semibold text-slate-400">
                      {d.label}
                    </p>
                  );
                }
                urut += 1;
                const idx = urut;
                const dipilih = d.nilai === sekarang;
                const disorot = idx === aktif;
                return (
                  <button
                    key={`${d.nilai}-${k}`}
                    type="button"
                    role="option"
                    aria-selected={dipilih}
                    disabled={d.mati}
                    data-idx={idx}
                    onMouseEnter={() => !d.mati && setAktif(idx)}
                    onClick={() => pilih(d.nilai)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      disorot ? "bg-blue-50 text-blue-800" : "text-slate-700"
                    } ${dipilih ? "font-semibold" : ""}`}
                  >
                    <span className="truncate">{d.label}</span>
                    {dipilih && <Check aria-hidden size={15} className="shrink-0 text-blue-600" />}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
