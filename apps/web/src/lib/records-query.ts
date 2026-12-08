import "server-only";

import { createClient } from "@/lib/supabase/server";

// 05 · GNL-3.1-T3 · Kayıt listesi sorgusu: en yeni önce, 50'şerli sayfa (AC4).
// Kaynak gunluk.panel_entries görünümü (divizyon-veri, 20261209282300_gunluk_panel_entries.sql).
// Görünüm sorgulayanın yetkisiyle çalışır; hangi kayıtların döneceğine RLS karar verir.
//
// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu tipler onlara bağlanır.
// Görünürlük yok: PO revizyonuyla (6 Aralık, GNL-1.8) görünürlük ayrımı kaldırıldı.

/** Bir sayfadaki kayıt sayısı (AC4). */
export const PAGE_SIZE = 50;

/** Değerler gunluk.entry_kind'den (20261208130200_gunluk_kayit; interaction ve memory divizyon-veri #84 ile eklendi). Sıra veritabanındaki gibi (GNL-1.3). */
export const RECORD_KINDS = ["work_done", "experience", "interaction", "memory", "learning"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

/** gunluk.panel_entries'ten okunan kolonlar. */
export type PanelEntryRow = {
  id: string;
  user_name: string;
  user_surname: string;
  /** Kayıt sahibinin kaydın tarihindeki ekibi; üyeliği yoksa null. */
  squad_name: string | null;
  kind: RecordKind;
  created_at: string;
  /** Metnin ilk 140 karakteri. */
  body_excerpt: string;
  body_truncated: boolean;
};

const COLUMNS = "id, user_name, user_surname, squad_name, kind, created_at, body_excerpt, body_truncated";

export type RecordsPage = {
  rows: PanelEntryRow[];
  /** Okunabilen toplam kayıt sayısı. */
  total: number;
  /** 1'den başlayan sayfa numarası. */
  page: number;
  /** Toplam sayfa sayısı; kayıt yoksa 0. */
  pageCount: number;
};

/**
 * @param squadIds Verilirse yalnız bu squad'ların kayıtları (mentor, GNL-3.3-T1). Kaydın squad'ı,
 *   yazıldığı gün yazarın üye olduğu squad'dır (panel_entries.squad_id).
 */
export async function fetchRecordsPage(page: number, squadIds?: number[]): Promise<RecordsPage> {
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase
    .schema("gunluk")
    .from("panel_entries")
    .select(COLUMNS, { count: "exact" });

  if (squadIds) {
    query = query.in("squad_id", squadIds);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + PAGE_SIZE - 1)
    .overrideTypes<PanelEntryRow[], { merge: false }>();

  if (error) {
    console.error("Panel: kayıt listesi okunamadı", error);
    throw new Error("Kayıtlar yüklenemedi.");
  }

  const total = count ?? 0;
  return {
    rows: data ?? [],
    total,
    page,
    pageCount: Math.ceil(total / PAGE_SIZE),
  };
}

/** URL'deki ?page değerini sayfa numarasına çevirir; geçersizse 1. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}
