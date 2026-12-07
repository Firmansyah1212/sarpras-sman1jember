"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Link2, UploadCloud, X } from "lucide-react";
import {
  MAX_FILE_BYTES,
  MAX_PICK_BYTES,
  acceptAttr,
  allowedMimes,
  fmtBytes,
  hasValidSignature,
  kindLabel,
  type FileSpec,
} from "@/lib/kurasi-config";

interface Props {
  spec: FileSpec;
  files: File[];
  onFiles: (files: File[]) => void;
  link?: string;
  onLink?: (value: string) => void;
  error?: string;
}

export default function FileField({ spec, files, onFiles, link = "", onLink, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState("");

  // Pratinjau foto
  const previews = useMemo(
    () => files.map((f) => (f.type.startsWith("image/") ? URL.createObjectURL(f) : null)),
    [files]
  );
  useEffect(() => {
    return () => previews.forEach((u) => u && URL.revokeObjectURL(u));
  }, [previews]);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked: File[] = Array.from(e.target.files ?? []);
    e.target.value = ""; // supaya berkas yang sama bisa dipilih ulang
    if (picked.length === 0) return;

    setLocalError("");
    const accepted: File[] = [];
    const mimes = allowedMimes(spec.kind);
    const room = spec.max - files.length;

    for (const f of picked) {
      if (!mimes.includes(f.type)) {
        setLocalError(`"${f.name}" ditolak. Format harus ${kindLabel(spec.kind)}.`);
        continue;
      }
      const limit = f.type === "application/pdf" ? MAX_FILE_BYTES : MAX_PICK_BYTES;
      if (f.size > limit) {
        setLocalError(`"${f.name}" terlalu besar (maksimal ${fmtBytes(limit)}).`);
        continue;
      }
      // Periksa isi berkas, bukan hanya nama/tipenya
      const head = new Uint8Array(await f.slice(0, 1024).arrayBuffer());
      if (!hasValidSignature(spec.kind, head)) {
        setLocalError(`"${f.name}" bukan berkas ${kindLabel(spec.kind)} yang valid.`);
        continue;
      }
      if (accepted.length >= room) {
        setLocalError(`Maksimal ${spec.max} berkas.`);
        break;
      }
      accepted.push(f);
    }

    if (accepted.length > 0) {
      // maks 1 berkas: ganti yang lama
      onFiles(spec.max === 1 ? accepted.slice(0, 1) : [...files, ...accepted]);
    }
  };

  const remove = (index: number) => {
    setLocalError("");
    onFiles(files.filter((_, i) => i !== index));
  };

  const shownError = error || localError;
  const full = files.length >= spec.max;

  return (
    <div id={`field-${spec.key}`} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <p className="text-sm font-semibold text-slate-800">
        {spec.label}
        {spec.proof === "file" && <span className="text-rose-500"> *</span>}
      </p>
      {spec.help && <p className="mt-1 text-xs leading-relaxed text-slate-500">{spec.help}</p>}

      {spec.hasLink && onLink && (
        <div className="mt-3">
          <label htmlFor={`link-${spec.key}`} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Link2 size={13} /> Tautan bukti (mis. Google Drive)
            {spec.proof === "file_or_link" && (
              <span className="font-normal text-slate-400">(isi tautan, atau unggah PDF di bawah)</span>
            )}
          </label>
          <input
            id={`link-${spec.key}`}
            value={link}
            maxLength={500}
            onChange={(e) => onLink(e.target.value)}
            placeholder="https://..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      )}

      <div className="mt-3">
        <input
          ref={inputRef}
          type="file"
          multiple={spec.max > 1}
          accept={acceptAttr(spec.kind)}
          onChange={pick}
          className="sr-only"
          id={`input-${spec.key}`}
          tabIndex={-1}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={full && spec.max > 1}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <UploadCloud size={17} />
          {files.length === 0 ? "Pilih berkas" : spec.max === 1 ? "Ganti berkas" : "Tambah berkas"}
        </button>
        <p className="mt-1.5 text-[11px] text-slate-400">
          Format {kindLabel(spec.kind)}
          {spec.max > 1 ? ` · maksimal ${spec.max} berkas` : ""} · maks. {fmtBytes(MAX_FILE_BYTES)} per berkas
        </p>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((f, i) => (
            <li key={`${f.name}-${f.size}-${i}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
              {previews[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previews[i]!} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                  <FileText size={20} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-700">{f.name}</p>
                <p className="text-[11px] text-slate-400">{fmtBytes(f.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Hapus ${f.name}`}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {shownError && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
          {shownError}
        </p>
      )}
    </div>
  );
}
