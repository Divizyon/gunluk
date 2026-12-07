import "server-only";

import { createClient } from "@/lib/supabase/server";
import { type AttendanceRow, istanbulToday } from "@/lib/attendance-grid";

// 19 · GNL-3.4-T2 · Katılım tablosu verisi.
// Katılım: gunluk.squad_attendance (divizyon-veri #86, GNL-3.4-T1). Fonksiyon yalnız
// gunluk/entries_all_read izni olanlara veri döner. Ekran ise panel izniyle açılır (checkRecordsAccess,
// gunluk/panel_records: program ekibi ve mentor; PO kararı 7 Aralık, Direktörlük kişi bazlı veri görmez).
// Ekip ve sprint listeleri ortak şemadan; oturum açan herkes okuyabilir.

export type Squad = { id: number; name: string };

export type DateRange = { from: string | null; to: string | null };

export async function fetchSquads(): Promise<Squad[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema("ortak")
    .from("squads")
    .select("id, name")
    .order("name")
    .overrideTypes<Squad[], { merge: false }>();

  if (error) {
    console.error("Panel: ekip listesi okunamadı", error);
    throw new Error("Ekipler yüklenemedi.");
  }
  return data ?? [];
}

/**
 * Varsayılan aralık: açık sprint (AC1). Bugünü kapsayan sprint yoksa en son başlamış sprint;
 * hiç sprint yoksa aralıksız (tüm program günleri).
 */
export async function fetchDefaultRange(): Promise<DateRange> {
  const supabase = await createClient();
  const today = istanbulToday();

  const { data, error } = await supabase
    .schema("ortak")
    .from("sprints")
    .select("starts_on, ends_on")
    .lte("starts_on", today)
    .order("starts_on", { ascending: false })
    .limit(1)
    .overrideTypes<{ starts_on: string; ends_on: string }[], { merge: false }>();

  if (error) {
    console.error("Panel: sprint okunamadı", error);
    throw new Error("Sprint bilgisi yüklenemedi.");
  }
  const sprint = data?.[0];
  return sprint ? { from: sprint.starts_on, to: sprint.ends_on } : { from: null, to: null };
}

export async function fetchAttendance(squadId: number | null, range: DateRange): Promise<AttendanceRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.schema("gunluk").rpc("squad_attendance", {
    p_squad_id: squadId,
    p_from: range.from,
    p_to: range.to,
  });

  if (error) {
    console.error("Panel: katılım tablosu okunamadı", error);
    throw new Error("Katılım tablosu yüklenemedi.");
  }
  // Veritabanı tipleri henüz üretilmediği için (T35) rpc sonucu tipsiz gelir; dönüş kolonları
  // divizyon-veri #86'daki fonksiyon tanımıyla aynı.
  return (data ?? []) as AttendanceRow[];
}
