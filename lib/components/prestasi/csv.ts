import { formatTanggal } from "@/lib/bk-config";
import { labelBidang, labelCapaian, labelTingkat, type PrestasiItem } from "@/lib/prestasi-config";

// Sel diawali = + - @ bisa dibaca Excel sebagai rumus; beri tanda petik agar aman
function sel(v: string | number) {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function unduhCsvPrestasi(items: PrestasiItem[], namaBerkas: string) {
  const urut = [...items].sort((a, b) => a.tanggal_lomba.localeCompare(b.tanggal_lomba) || a.nama.localeCompare(b.nama));
  const baris: (string | number)[][] = [
    ["No", "Tanggal lomba", "Nama", "Kelas", "Nama lomba", "Penyelenggara", "Bidang", "Tingkat", "Capaian", "No sertifikat", "Link sertifikat"],
  ];
  urut.forEach((p, i) =>
    baris.push([
      i + 1,
      formatTanggal(p.tanggal_lomba),
      p.nama,
      p.kelas,
      p.nama_lomba,
      p.penyelenggara ?? "",
      labelBidang(p.bidang),
      labelTingkat(p.tingkat),
      labelCapaian(p.capaian),
      p.no_sertifikat ?? "",
      p.link_sertifikat ?? "",
    ])
  );
  // BOM agar Excel membaca UTF-8 dengan benar
  const isi = "﻿" + baris.map((r) => r.map(sel).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([isi], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${namaBerkas}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
