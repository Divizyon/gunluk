// 02 · GNL-10.1-T2 · İstatistiklerim verisi. Sayılar divizyon-veri'deki fonksiyonlardan
// (20261216221010_gunluk_kisisel_istatistik.sql, docs/gunluk/donem-ozeti-istatistik.md):
//   gunluk.my_stats(p_from, p_to): kayıt sayısı, kayıt bırakılan gün / program günü (ortak sayaç)
//   gunluk.my_period_summary(p_from, p_to): türe göre kayıt sayısı (Kazanım özetiyle aynı)
//   gunluk.my_top_tags(p_from, p_to): en çok kullanılan 5 etiket
//   gunluk.my_weekly_stats(): son 4 program haftası (04 · GNL-10.2-T2)
// Hepsi yalnız oturumdaki kişinin verisi; yayından kaldırılan kayıt sayılmaz.

import { supabase } from '../lib/supabase';
import { RECORD_KINDS, type RecordKind } from '../records/record-types';
import { buildPeriods, formatDateRange, type Period, type Sprint } from '../summary/period-options';
import { rangeParams } from '../summary/period-summary-query';
import { buildKindRows, weekRange, withWeekPeriod, type KindRow } from './stats-periods';
import type { Week } from './weekly';

/** Dönem seçenekleri: "Bu hafta" (varsayılan), bu sprint, geçmiş sprintler, programın tamamı. */
export function buildStatsPeriods(sprints: readonly Sprint[], today: string): Period[] {
  const { from, to } = weekRange(today);
  return withWeekPeriod(today, formatDateRange(from, to), buildPeriods(sprints, today));
}

export type TopTag = { id: string; name: string; count: number };

export type Stats = {
  entryCount: number;
  entryDays: number;
  programDays: number;
  kinds: KindRow<RecordKind>[];
  tags: TopTag[];
};

type StatsRow = { entry_count: number; entry_days: number; program_days: number };
type SummaryRow = { kind: string; entry_count: number };
type TagRow = { tag_id: string; name: string; entry_count: number };

export async function fetchStats(period: Period): Promise<Stats> {
  const params = rangeParams(period);
  const db = supabase.schema('gunluk');
  const [stats, summary, tags] = await Promise.all([
    db.rpc('my_stats', params),
    db.rpc('my_period_summary', params),
    db.rpc('my_top_tags', params),
  ]);
  if (stats.error) throw stats.error;
  if (summary.error) throw summary.error;
  if (tags.error) throw tags.error;

  // Üretilen veritabanı tipleri henüz yok (record-types.ts); satır biçimleri fonksiyonların dönüşü.
  const row = ((stats.data ?? []) as StatsRow[])[0];
  const counts = new Map(((summary.data ?? []) as SummaryRow[]).map((item) => [item.kind, item.entry_count]));
  return {
    entryCount: row?.entry_count ?? 0,
    entryDays: row?.entry_days ?? 0,
    programDays: row?.program_days ?? 0,
    kinds: buildKindRows(RECORD_KINDS, counts),
    tags: ((tags.data ?? []) as TagRow[]).map((tag) => ({ id: tag.tag_id, name: tag.name, count: tag.entry_count })),
  };
}

type WeekRow = { week_start: string; week_end: string; entry_count: number };

/**
 * 04 · GNL-10.2-T2: son 4 program haftası, eskiden yeniye (gunluk.my_weekly_stats, GNL-10.2-T1). Dönem seçiciden
 * bağımsızdır: hep bugüne göre son 4 hafta.
 */
export async function fetchWeeklyStats(): Promise<Week[]> {
  const { data, error } = await supabase.schema('gunluk').rpc('my_weekly_stats');
  if (error) throw error;
  return ((data ?? []) as WeekRow[]).map((row) => ({
    weekStart: row.week_start,
    weekEnd: row.week_end,
    entryCount: row.entry_count,
  }));
}
