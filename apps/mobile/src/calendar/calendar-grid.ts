// Takvim ızgarası (tasarım: "Takvim"): hafta Pazartesi'den başlar, günler "YYYY-MM-DD" metni olarak taşınır.
// Saf fonksiyonlar; saat dilimine bağlı değildir (yalnızca takvim aritmetiği yapılır).

import { MONTHS, WEEKDAYS } from '../records/record-date';

/** month: 1-12. */
export type MonthRef = { year: number; month: number };

/** Tasarımdaki gün başlıkları, Pazartesi'den başlar. */
export const WEEKDAY_HEADERS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'] as const;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function addMonths(ref: MonthRef, delta: number): MonthRef {
  const index = ref.year * 12 + (ref.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function monthOf(date: string): MonthRef {
  const [year, month] = date.split('-').map(Number);
  return { year, month };
}

export function isSameMonth(a: MonthRef, b: MonthRef): boolean {
  return a.year === b.year && a.month === b.month;
}

export function dateKey(ref: MonthRef, day: number): string {
  return `${ref.year}-${pad(ref.month)}-${pad(day)}`;
}

export function daysInMonth(ref: MonthRef): number {
  return new Date(Date.UTC(ref.year, ref.month, 0)).getUTCDate();
}

/**
 * Ayın hücreleri, 7'şerli satırlar halinde: ayın ilk gününden önceki boşluklar `null`, günler 1..N,
 * son satır sonda `null` ile tamamlanır. Pazartesi = 0.
 */
export function buildMonthCells(ref: MonthRef): (number | null)[] {
  const firstWeekday = new Date(Date.UTC(ref.year, ref.month - 1, 1)).getUTCDay(); // Pazar = 0
  const leading = (firstWeekday + 6) % 7;
  const days = daysInMonth(ref);
  const cells: (number | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: days }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** { 2026, 12 } -> "Aralık 2026". */
export function formatMonthTitle(ref: MonthRef): string {
  return `${MONTHS[ref.month - 1]} ${ref.year}`;
}

/** "2026-12-10" -> "10 Aralık" (ekran okuyucu etiketi). */
export function formatDayMonth(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

/** "2026-12-10" -> "10 Aralık, Perşembe" (seçili gün başlığı). */
export function formatDayHeading(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${day} ${MONTHS[month - 1]}, ${weekday}`;
}

/** Seçili gün: görüntülenen ay bugünü içeriyorsa bugün, değilse ayın ilk günü. */
export function defaultSelectedDay(ref: MonthRef, today: string): string {
  return isSameMonth(ref, monthOf(today)) ? today : dateKey(ref, 1);
}
