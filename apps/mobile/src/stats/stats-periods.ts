// 02 · GNL-10.1-T2 · İstatistiklerim: "Bu hafta" dönemi ve tür satırlarının hesabı. Çalışma anında hiçbir modül
// içe aktarmaz (yalnız tipler): birim testi (stats-periods.test.ts) Node ile cihazsız çalışsın diye.
// Bunları birleştiren buildStatsPeriods stats-query.ts'tedir.
//
// Hafta Pazartesi–Pazar, İstanbul günü (divizyon-veri docs/gunluk/donem-ozeti-istatistik.md).

import type { Period } from '../summary/period-options';

export const WEEK_PERIOD_KEY = 'week';

/** Tasarımdaki boş durum metni; bütün dönemlerde aynı. */
export const STATS_EMPTY_TITLE = 'Bu dönemde henüz kaydın yok.';

/** "2026-12-17" → içinde bulunduğu haftanın Pazartesi'si ve Pazar'ı. */
export function weekRange(today: string): { from: string; to: string } {
  const [y, m, d] = today.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const sinceMonday = (date.getUTCDay() + 6) % 7; // Pazartesi 0, Pazar 6
  const monday = new Date(date.getTime() - sinceMonday * 86_400_000);
  const sunday = new Date(monday.getTime() + 6 * 86_400_000);
  return { from: monday.toISOString().slice(0, 10), to: sunday.toISOString().slice(0, 10) };
}

/**
 * Seçenekler menüdeki sırayla: "Bu hafta" (varsayılan), ardından Kazanım özetinin seçenekleri (bu sprint, geçmiş
 * sprintler, programın tamamı). rangeLabel haftanın "14–20 Aralık" biçimi (period-options.formatDateRange).
 */
export function withWeekPeriod(today: string, rangeLabel: string, periods: readonly Period[]): Period[] {
  const { from, to } = weekRange(today);
  const label = `Bu hafta · ${rangeLabel}`;
  const week: Period = { key: WEEK_PERIOD_KEY, name: 'Bu hafta', label, title: label, emptyTitle: STATS_EMPTY_TITLE, from, to };
  return [week, ...periods.map((period) => ({ ...period, emptyTitle: STATS_EMPTY_TITLE }))];
}

export type KindRow<K extends string = string> = { kind: K; count: number; percent: number };

/**
 * Verilen türlerin hepsi, verilen sırayla (kaydı olmayan tür 0 ile görünür, tasarım). Oran tam sayıya yuvarlanır;
 * toplam 0 ise hepsi 0.
 */
export function buildKindRows<K extends string>(kinds: readonly K[], counts: ReadonlyMap<string, number>): KindRow<K>[] {
  const total = kinds.reduce((sum, kind) => sum + (counts.get(kind) ?? 0), 0);
  return kinds.map((kind) => {
    const count = counts.get(kind) ?? 0;
    return { kind, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 };
  });
}
