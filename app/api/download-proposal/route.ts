import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Endpoint ini hanya mengirim DAFTAR file proposal (ringan dan cepat).
// Pengunduhan PDF dan pembuatan ZIP dilakukan di browser admin
// (lihat components/DownloadProposalButton.tsx), supaya tidak terkena
// batas waktu dan batas ukuran respons di Vercel.
export async function GET() {
  try {
    // Khusus admin
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
    }

    const { data, error } = await supabaseAdmin
      .from("peminjaman")
      .select("nama, kelas, ruangan, tanggal, file_url")
      .not("file_url", "is", null)
      .order("tanggal", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const safe = (text: string | null) =>
      (text ?? "").replace(/[\\/:*?"<>|]/g, "_").trim();

    // Nama file harus unik, kalau tidak file dengan nama sama saling menimpa di dalam ZIP
    const used = new Set<string>();

    const items = (data ?? [])
      .filter((item) => item.file_url)
      .map((item) => {
        const base = `${item.tanggal}_${safe(item.nama)}_${safe(item.kelas)}_${safe(item.ruangan)}`;
        let filename = `${base}.pdf`;
        let n = 2;
        while (used.has(filename)) {
          filename = `${base}_${n}.pdf`;
          n++;
        }
        used.add(filename);
        return { url: item.file_url as string, filename };
      });

    return NextResponse.json(
      { items },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message ?? "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}
