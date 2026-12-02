 "use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

async function requireAdminSession() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Sesi admin tidak ditemukan. Silakan login kembali.");
}

export async function saveSchoolSettings(formData: FormData) {
  await requireAdminSession();

  const schoolName = String(formData.get("school_name") || "").trim();
  const schoolAddress = String(formData.get("school_address") || "").trim();
  const academicYear = String(formData.get("academic_year") || "").trim();

  if (!schoolName || !academicYear) {
    throw new Error("Nama sekolah dan tahun pelajaran wajib diisi.");
  }
  if (schoolName.length > 150 || schoolAddress.length > 300 || academicYear.length > 20) {
    throw new Error("Ada isian yang melebihi batas karakter.");
  }

  const { error } = await supabaseAdmin.from("school_settings").upsert({
    id: true,
    school_name: schoolName,
    school_address: schoolAddress,
    academic_year: academicYear,
    updated_at: new Date().toISOString(),
  }, { onConflict: "id" });

  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  revalidatePath("/admin/pengaturan");
}

export async function uploadSchoolLogo(formData: FormData) {
  await requireAdminSession();

  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) throw new Error("Pilih file logo terlebih dahulu.");
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) throw new Error("Logo harus berupa PNG, JPG, atau WEBP.");
  if (file.size > 2 * 1024 * 1024) throw new Error("Ukuran logo maksimal 2 MB.");

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const fileName = `logo-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from("school-assets")
    .upload(fileName, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabaseAdmin.storage.from("school-assets").getPublicUrl(fileName);
  const { error: dbError } = await supabaseAdmin.from("school_settings").upsert({
    id: true,
    logo_url: data.publicUrl,
    updated_at: new Date().toISOString(),
  }, { onConflict: "id" });
  if (dbError) throw new Error(dbError.message);

  revalidatePath("/", "layout");
  revalidatePath("/admin/pengaturan");
}
