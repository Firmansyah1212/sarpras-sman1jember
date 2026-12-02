import { supabaseAdmin } from "@/lib/supabase/admin";

export type SchoolSettings = {
  school_name: string;
  school_address: string;
  academic_year: string;
  logo_url: string | null;
};

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  school_name: "SMA Negeri 1 Jember",
  school_address: "",
  academic_year: "2026/2027",
  logo_url: null,
};

export async function getSchoolSettings(): Promise<SchoolSettings> {
  const { data, error } = await supabaseAdmin
    .from("school_settings")
    .select("school_name, school_address, academic_year, logo_url")
    .eq("id", true)
    .maybeSingle();

  if (error || !data) return DEFAULT_SCHOOL_SETTINGS;
  return {
    school_name: data.school_name || DEFAULT_SCHOOL_SETTINGS.school_name,
    school_address: data.school_address || "",
    academic_year: data.academic_year || DEFAULT_SCHOOL_SETTINGS.academic_year,
    logo_url: data.logo_url || null,
  };
}
