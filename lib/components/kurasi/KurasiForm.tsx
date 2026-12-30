"use client";

import Select from "@/components/ui/Select";
import { Fragment, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { discardKurasiUpload, prepareKurasiUpload, submitKurasi } from "@/lib/actions-kurasi";
import {
  FIELDS,
  FILE_FIELDS,
  KURASI_BUCKET,
  PENGHARGAAN,
  STEPS,
  fmtDate,
  linkKey,
  validateStep,
  type Errors,
  type FieldSpec,
  type FileSpec,
} from "@/lib/kurasi-config";
import FileField from "./FileField";

const fieldClass =
  "mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-4";
const okBorder = "border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-blue-500/10";
const errBorder = "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10";

/* ---------- kecilkan pas foto PNG yang terlalu besar ----------
   Format tetap PNG (tidak diubah ke JPG). Hanya dikecilkan jika sisi terpanjangnya
   lebih dari 1200 px (cukup untuk pas foto 4x6) dan hasilnya memang lebih kecil. */
async function shrinkPng(file: File, maxDim = 1200): Promise<File> {
  if (file.type !== "image/png") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    if (scale === 1) {
      bitmap.close?.();
      return file;
    }

    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();

    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (!blob || blob.size >= file.size) return file;

    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".png", { type: "image/png" });
  } catch {
    return file;
  }
}

/* ---------- satu kolom isian ---------- */
function SpecField({
  spec,
  value,
  error,
  onChange,
}: {
  spec: FieldSpec;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const id = `field-${spec.key}`;
  const cls = `${fieldClass} ${error ? errBorder : okBorder}`;

  return (
    <div className={spec.half ? "" : "sm:col-span-2"}>
      <label htmlFor={id} className="text-xs font-semibold text-slate-600">
        {spec.label}
        {spec.required && <span className="text-rose-500"> *</span>}
      </label>

      {spec.type === "select" ? (
        <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cls}>
          <option value="">Pilih...</option>
          {spec.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      ) : spec.type === "textarea" ? (
        <textarea id={id} rows={3} maxLength={spec.max} value={value} placeholder={spec.placeholder} onChange={(e) => onChange(e.target.value)} className={`${cls} resize-none`} />
      ) : (
        <input
          id={id}
          type={spec.type === "digits" ? "text" : spec.type === "url" ? "text" : spec.type}
          inputMode={spec.type === "digits" ? "numeric" : spec.type === "tel" ? "tel" : undefined}
          maxLength={spec.max}
          value={value}
          placeholder={spec.placeholder}
          onChange={(e) => onChange(spec.type === "digits" ? e.target.value.replace(/\D/g, "") : e.target.value)}
          className={cls}
        />
      )}

      {spec.help && !error && <p className="mt-1 text-[11px] text-slate-400">{spec.help}</p>}
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

const fileSpecOf = (key: string) => FILE_FIELDS.find((f) => f.key === key) as FileSpec;

export default function KurasiForm() {
  const topRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(1);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File[]>>({});
  const [penghargaan, setPenghargaan] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [pernyataan, setPernyataan] = useState(false);
  const [hp, setHp] = useState(""); // kolom jebakan bot
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [doneName, setDoneName] = useState<string | null>(null);

  const fileCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const [k, v] of Object.entries(files)) c[k] = v.length;
    return c;
  }, [files]);

  const val = (k: string) => values[k] ?? "";

  const setValue = (key: string, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const setFileList = (key: string, list: File[]) => {
    setFiles((f) => ({ ...f, [key]: list }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const togglePenghargaan = (p: string) => {
    setPenghargaan((list) => (list.includes(p) ? list.filter((x) => x !== p) : [...list, p]));
    if (errors.penghargaan_jenis) setErrors((e) => ({ ...e, penghargaan_jenis: "" }));
  };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const focusFirstError = (errs: Errors) => {
    const key = Object.keys(errs).find((k) => errs[k]);
    if (!key) return;
    requestAnimationFrame(() => {
      document.getElementById(`field-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const goNext = () => {
    const errs = validateStep(step, values, fileCounts, penghargaan);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    setErrors({});
    setStep((s) => s + 1);
    scrollTop();
  };

  const goBack = () => {
    setErrors({});
    setSubmitError("");
    setStep((s) => Math.max(1, s - 1));
    scrollTop();
  };

  /* ---------- kirim ---------- */
  const submit = async () => {
    setSubmitError("");

    for (const s of [1, 2, 3, 4]) {
      const errs = validateStep(s, values, fileCounts, penghargaan);
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        setStep(s);
        setSubmitError("Masih ada isian yang belum lengkap. Silakan periksa langkah ini.");
        setTimeout(() => focusFirstError(errs), 100);
        return;
      }
    }
    if (!pernyataan) {
      setSubmitError("Centang pernyataan kebenaran data terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    let uploadId: string | null = null;
    let uploadedPaths: string[] = [];

    try {
      // 1. Kumpulkan berkas dan kecilkan foto
      const flat: { field: string; file: File }[] = [];
      for (const spec of FILE_FIELDS) for (const f of files[spec.key] ?? []) flat.push({ field: spec.key, file: f });

      const prepared: { field: string; file: File }[] = [];
      for (let i = 0; i < flat.length; i++) {
        setProgress({ done: i, total: flat.length, label: "Memeriksa berkas..." });
        prepared.push({ field: flat[i].field, file: await shrinkPng(flat[i].file) });
      }

      // 2. Minta tautan unggah dari server
      setProgress({ done: 0, total: prepared.length, label: "Menyiapkan unggahan..." });
      const prep = await prepareKurasiUpload(
        prepared.map((p) => ({ field: p.field, name: p.file.name, size: p.file.size, type: p.file.type }))
      );
      if (!prep.success || !prep.id || !prep.uploads) throw new Error(prep.message);

      uploadId = prep.id;
      const uploads = prep.uploads;

      // 3. Unggah langsung ke Supabase (3 berkas sekaligus)
      const supabase = createClient();
      let next = 0;
      let uploaded = 0;

      const worker = async () => {
        while (next < prepared.length) {
          const i = next++;
          const { file } = prepared[i];
          const { path, token } = uploads[i];
          const { error } = await supabase.storage
            .from(KURASI_BUCKET)
            .uploadToSignedUrl(path, token, file, { contentType: file.type });
          if (error) throw new Error(`Gagal mengunggah "${file.name}": ${error.message}`);
          uploadedPaths.push(path);
          uploaded++;
          setProgress({ done: uploaded, total: prepared.length, label: `Mengunggah berkas ${uploaded}/${prepared.length}` });
        }
      };

      const results = await Promise.allSettled(
        Array.from({ length: Math.min(3, prepared.length) }, worker)
      );
      const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult | undefined;
      if (rejected) {
        throw rejected.reason instanceof Error ? rejected.reason : new Error("Gagal mengunggah berkas.");
      }

      // 4. Simpan data pengajuan
      setProgress({ done: prepared.length, total: prepared.length, label: "Menyimpan pengajuan..." });
      const result = await submitKurasi({
        id: uploadId,
        values,
        penghargaan_jenis: penghargaan,
        files: prepared.map((p, i) => ({
          field: p.field,
          path: uploads[i].path,
          name: p.file.name,
          size: p.file.size,
          type: p.file.type,
        })),
        pernyataan,
        hp,
      });

      if (!result.success) throw new Error(result.message);

      uploadId = null; // sudah tersimpan, jangan dibersihkan
      setDoneName(val("nama_lengkap"));
      scrollTop();
    } catch (err) {
      if (uploadId && uploadedPaths.length > 0) {
        discardKurasiUpload(uploadId, uploadedPaths).catch(() => {});
      }
      setSubmitError(err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim.");
    } finally {
      setSubmitting(false);
      setProgress(null);
    }
  };

  const reset = () => {
    setStep(1);
    setValues({});
    setFiles({});
    setPenghargaan([]);
    setErrors({});
    setPernyataan(false);
    setSubmitError("");
    setDoneName(null);
  };

  /* ---------- tampilan sukses ---------- */
  if (doneName !== null) {
    return (
      <div ref={topRef} className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={34} />
        </span>
        <h2 className="mt-5 text-xl font-bold text-[#14213d]">Pengajuan terkirim</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Pengajuan kurasi prestasi atas nama <b className="text-slate-800">{doneName}</b> sudah kami terima dan akan
          diperiksa oleh pihak sekolah. Pastikan nomor HP dan email yang kamu isi aktif.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button type="button" onClick={reset} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
            Ajukan prestasi lain
          </button>
          <Link href="/" className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">
            Kembali ke dashboard
          </Link>
        </div>
      </div>
    );
  }

  const stepFields = (s: number) => FIELDS.filter((f) => f.step === s);

  const renderFields = (list: FieldSpec[]) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {list.map((spec) => (
        <Fragment key={spec.key}>
          <SpecField spec={spec} value={val(spec.key)} error={errors[spec.key]} onChange={(v) => setValue(spec.key, v)} />
          {spec.key === "capaian_prestasi" && val("capaian_prestasi") === "Lainnya" && (
            <div className="sm:col-span-2">
              <label htmlFor="field-capaian_lainnya" className="text-xs font-semibold text-slate-600">
                Tuliskan capaian prestasi <span className="text-rose-500">*</span>
              </label>
              <input
                id="field-capaian_lainnya"
                maxLength={60}
                value={val("capaian_lainnya")}
                onChange={(e) => setValue("capaian_lainnya", e.target.value)}
                className={`${fieldClass} ${errors.capaian_lainnya ? errBorder : okBorder}`}
              />
              {errors.capaian_lainnya && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.capaian_lainnya}</p>}
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );

  const renderFile = (key: string) => {
    const spec = fileSpecOf(key);
    return (
      <FileField
        key={key}
        spec={spec}
        files={files[key] ?? []}
        onFiles={(l) => setFileList(key, l)}
        link={spec.hasLink ? val(linkKey(key)) : undefined}
        onLink={spec.hasLink ? (v) => setValue(linkKey(key), v) : undefined}
        error={errors[key]}
      />
    );
  };

  const section = (title: string, children: React.ReactNode) => (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-[#14213d]">{title}</h3>
      {children}
    </div>
  );

  /* ---------- ringkasan (langkah 5) ---------- */
  const summaryRow = (label: string, value: string) => (
    <div key={label} className="flex flex-col gap-0.5 border-b border-slate-100 py-2 last:border-0 sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-xs text-slate-500 sm:w-48">{label}</dt>
      <dd className="min-w-0 break-words text-sm font-medium text-slate-800">{value || "—"}</dd>
    </div>
  );

  const display = (spec: FieldSpec) => {
    const v = val(spec.key);
    if (spec.type === "date") return fmtDate(v);
    if (spec.key === "capaian_prestasi" && v === "Lainnya") return val("capaian_lainnya");
    return v;
  };

  const totalFiles = Object.values(files).reduce((n, l) => n + l.length, 0);

  return (
    <div ref={topRef} className="scroll-mt-24">
      {/* ===== Indikator langkah ===== */}
      <ol className="mb-6 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {STEPS.map((s) => {
          const active = s.id === step;
          const done = s.id < step;
          return (
            <li key={s.id} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${active ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : done ? "text-emerald-600" : "text-slate-400"}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${active ? "bg-white/20" : done ? "bg-emerald-100" : "bg-slate-100"}`}>
                {done ? <Check size={12} /> : s.id}
              </span>
              <span className={active ? "" : "hidden sm:inline"}>{s.title}</span>
            </li>
          );
        })}
      </ol>

      {/* kolom jebakan bot: tidak terlihat oleh manusia */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Jangan diisi
          <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
        </label>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7">
        {step === 1 && (
          <>
            <h2 className="text-base font-bold text-[#14213d]">Data Diri</h2>
            {renderFields(stepFields(1))}
            {renderFile("foto_resmi")}
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-base font-bold text-[#14213d]">Data Prestasi</h2>
            {renderFields(stepFields(2))}
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className="text-base font-bold text-[#14213d]">Bukti Prestasi</h2>
              <p className="mt-1 text-xs text-slate-500">Unggah berkas PDF atau isi tautan (mis. Google Drive) yang membuktikan prestasimu.</p>
            </div>
            <div className="space-y-4">
              {["sk_pemenang", "sertifikat", "foto_juara", "foto_lomba", "juknis"].map(renderFile)}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div>
              <h2 className="text-base font-bold text-[#14213d]">Kelengkapan Kurasi Ajang</h2>
              <p className="mt-1 text-xs text-slate-500">
                Bagian ini menjelaskan kualitas ajang yang kamu ikuti. Setiap bagian perlu dibuktikan dengan berkas atau tautan.
              </p>
            </div>

            {section("1. Konsistensi frekuensi penyelenggaraan", (
              <>
                {renderFields(stepFields(4).filter((f) => f.key === "frekuensi"))}
                {renderFile("konsistensi")}
              </>
            ))}

            {section("2. Sarana dan prasarana ajang", renderFile("sarpras"))}

            {section("3. Penghargaan / apresiasi dari penyelenggara", (
              <>
                <div id="field-penghargaan_jenis">
                  <p className="text-xs font-semibold text-slate-600">
                    Jenis penghargaan <span className="text-rose-500">*</span>{" "}
                    <span className="font-normal text-slate-400">(boleh lebih dari satu)</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {PENGHARGAAN.map((p) => {
                      const on = penghargaan.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          onClick={() => togglePenghargaan(p)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${on ? "border-blue-500 bg-blue-50 text-blue-700 ring-4 ring-blue-500/10" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                        >
                          {on && <Check size={13} />} {p}
                        </button>
                      );
                    })}
                  </div>
                  {errors.penghargaan_jenis && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{errors.penghargaan_jenis}</p>}
                </div>
                {renderFile("penghargaan")}
              </>
            ))}

            {section("4. Dokumen standar penyelenggaraan", renderFile("dokumen_standar"))}

            {section("5. Tingkatan seleksi ajang", (
              <>
                {renderFields(stepFields(4).filter((f) => f.key === "tingkatan_seleksi" || f.key === "tahapan_seleksi"))}
                {renderFile("tingkatan_seleksi_bukti")}
              </>
            ))}
          </>
        )}

        {step === 5 && (
          <>
            <div>
              <h2 className="text-base font-bold text-[#14213d]">Tinjau & Kirim</h2>
              <p className="mt-1 text-xs text-slate-500">Periksa kembali data kamu. Gunakan tombol Kembali untuk memperbaiki.</p>
            </div>

            <dl className="rounded-xl border border-slate-200 px-4 py-1">
              {[...stepFields(1), ...stepFields(2)].map((spec) => summaryRow(spec.label, display(spec)))}
              {summaryRow("Berkas terlampir", `${totalFiles} berkas`)}
            </dl>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <input
                type="checkbox"
                checked={pernyataan}
                onChange={(e) => setPernyataan(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-blue-600"
              />
              <span className="text-xs leading-relaxed text-slate-600">
                <ShieldCheck size={14} className="mr-1 inline text-blue-600" />
                Saya menyatakan bahwa seluruh data dan berkas yang saya kirim adalah benar dan dapat dipertanggungjawabkan.
              </span>
            </label>
          </>
        )}

        {submitError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {submitting && progress && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-700">
              <Loader2 size={16} className="animate-spin" /> {progress.label}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-[width] duration-200"
                style={{ width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-blue-600/80">Jangan tutup halaman ini sampai selesai.</p>
          </div>
        )}

        {/* ===== Tombol navigasi ===== */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 1 || submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:invisible"
          >
            <ArrowLeft size={16} /> Kembali
          </button>

          {step < 5 ? (
            <button type="button" onClick={goNext} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
              Lanjut <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting || !pernyataan}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {submitting ? "Mengirim..." : "Kirim Pengajuan"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
