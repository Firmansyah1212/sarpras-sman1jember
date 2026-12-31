import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText } from "lucide-react";
import { requireAdminPage } from "@/lib/inventaris";
import { getKurasiDetail } from "@/lib/kurasi";
import { FIELDS, FILE_FIELDS, fmtBytes, fmtDate } from "@/lib/kurasi-config";
import KurasiStatusBadge from "@/components/kurasi/KurasiStatusBadge";
import KurasiDetailActions from "@/components/kurasi/KurasiDetailActions";

export const dynamic = "force-dynamic";

const isUrl = (v: string) => /^https?:\/\//i.test(v.trim());

export default async function KurasiDetailPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  await requireAdminPage();
  const { id } = await params;

  const detail = await getKurasiDetail(id);
  if (!detail) return notFound();
  const { row, filesWithUrl } = detail;

  const record = row as unknown as Record<string, unknown>;
  const show = (key: string, type: string) => {
    const v = record[key];
    if (v === null || v === undefined || v === "") return "—";
    if (type === "date") return fmtDate(String(v));
    if (type === "url" && typeof v === "string") return v;
    return String(v);
  };

  const dataSection = (title: string, step: number, extra?: { label: string; value: string }[]) => (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <h2 className="text-sm font-bold text-[#14213d]">{title}</h2>
      <dl className="mt-3 divide-y divide-slate-100">
        {FIELDS.filter((f) => f.step === step).map((f) => {
          const v = show(f.key, f.type);
          return (
            <div key={f.key} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
              <dt className="shrink-0 text-xs text-slate-500 sm:w-52">{f.label}</dt>
              <dd className="min-w-0 break-words [overflow-wrap:anywhere] text-sm font-medium text-slate-800">
                {f.type === "url" && v !== "—" ? (
                  <a href={v} target="_blank" rel="noopener noreferrer" className="break-all text-blue-600 hover:underline">
                    {v} <ExternalLink size={12} className="inline align-[-1px]" />
                  </a>
                ) : (
                  v
                )}
              </dd>
            </div>
          );
        })}
        {extra?.map((e) => (
          <div key={e.label} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
            <dt className="shrink-0 text-xs text-slate-500 sm:w-52">{e.label}</dt>
            <dd className="min-w-0 break-words text-sm font-medium text-slate-800">{e.value || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );

  return (
    <div className="space-y-6">
      <Link href="/admin/kurasi" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-blue-600">
        <ArrowLeft size={14} /> Kembali ke daftar
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[#14213d]">{row.nama_lengkap}</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Kelas {row.kelas_tingkat} {row.jurusan} · dikirim {fmtDate(row.created_at)}
          </p>
        </div>
        <KurasiStatusBadge status={row.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          {dataSection("Data Diri", 1)}
          {dataSection("Data Prestasi", 2)}
          {dataSection("Kelengkapan Kurasi", 4, [
            { label: "Jenis penghargaan", value: (row.penghargaan_jenis ?? []).join(", ") },
          ])}

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-bold text-[#14213d]">Berkas & Bukti</h2>
            <p className="mt-0.5 text-[11px] text-slate-400">Tautan berkas berlaku selama 1 jam. Muat ulang halaman untuk memperbarui.</p>

            <div className="mt-4 space-y-5">
              {FILE_FIELDS.map((spec) => {
                const list = filesWithUrl[spec.key] ?? [];
                const link = row.tautan?.[spec.key];
                return (
                  <div key={spec.key}>
                    <p className="text-xs font-semibold text-slate-600">{spec.label}</p>

                    {link && (
                      <p className="mt-1.5 break-words text-sm">
                        {isUrl(link) ? (
                          <a href={link} target="_blank" rel="noopener noreferrer" className="break-all text-blue-600 hover:underline">
                            {link} <ExternalLink size={12} className="inline align-[-1px]" />
                          </a>
                        ) : (
                          <span className="text-slate-700">{link}</span>
                        )}
                      </p>
                    )}

                    {list.length === 0 && !link && <p className="mt-1.5 text-xs text-slate-400">Tidak ada.</p>}

                    {list.length > 0 && (
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {list.map((f) => {
                          const isImage = f.type.startsWith("image/");
                          return (
                            <li key={f.path}>
                              {f.url ? (
                                <a
                                  href={f.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2 transition hover:border-blue-300 hover:bg-blue-50"
                                >
                                  {isImage ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={f.url} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                                  ) : (
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                                      <FileText size={22} />
                                    </span>
                                  )}
                                  <span className="min-w-0">
                                    <span className="block truncate text-xs font-semibold text-slate-700">{f.name}</span>
                                    <span className="text-[11px] text-slate-400">{fmtBytes(f.size)} · buka</span>
                                  </span>
                                </a>
                              ) : (
                                <p className="rounded-xl border border-dashed border-slate-200 p-3 text-xs text-slate-400">
                                  {f.name} (berkas tidak ditemukan)
                                </p>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="h-fit lg:sticky lg:top-[100px]">
          <KurasiDetailActions id={row.id} status={row.status} catatan={row.catatan_admin ?? ""} />
        </aside>
      </div>
    </div>
  );
}
