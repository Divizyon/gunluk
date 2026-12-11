// 03 · GNL-4.1-T2 · Günlüğüm: kayıtları günlere ayırma ve gün başlığı metni.
// Liste en yeni üstte gelir (09 · GNL-1.10-T1); burada sıra değiştirilmez, yalnız aynı güne düşen ardışık
// kayıtların üstüne bir başlık eklenir. Gün, kaydın İstanbul günüdür (recordDate; entry_date ya da created_at'ten).

import { MONTHS, WEEKDAYS } from './record-date';
import type { RecordSummary } from './record-types';

export type JournalRow<T extends RecordSummary> =
  | { type: 'day'; key: string; date: string; programDay: number | null }
  | { type: 'record'; key: string; record: T };

/** "2026-12-09", 12 → "9 Aralık Çarşamba · Gün 12". Program günü yoksa (program dışı ya da okunamadı) numarasız. */
export function formatDayHeader(date: string, programDay: number | null): string {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  const label = `${day} ${MONTHS[month - 1]} ${weekday}`;
  return programDay === null ? label : `${label} · Gün ${programDay}`;
}

/**
 * Kayıt listesini gün başlıklı satırlara çevirir. Bir günün numarası o günün ilk kaydından alınır; aynı günün
 * kayıtları aynı program gününe bağlıdır. Sayfa sınırında bölünen gün için başlık tekrar edilmez.
 */
export function groupByDay<T extends RecordSummary>(records: readonly T[]): JournalRow<T>[] {
  const rows: JournalRow<T>[] = [];
  let currentDate: string | null = null;
  for (const record of records) {
    if (record.recordDate !== currentDate) {
      currentDate = record.recordDate;
      rows.push({ type: 'day', key: `day-${currentDate}`, date: currentDate, programDay: record.programDay });
    }
    rows.push({ type: 'record', key: record.id, record });
  }
  return rows;
}
