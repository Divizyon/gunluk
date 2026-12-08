// Kayıt kartındaki zaman satırı (tasarım: "Bugün · 14:30", "Dün · 16:40", "3 Ara · 11:05").
// Zamanlar İstanbul saatiyle gösterilir; "bugün" etiketi de İstanbul gününe göredir.

import { istanbulDateOf, istanbulTimeOf } from '../lib/istanbul-time';

const SHORT_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function previousDay(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10);
}

/** "2026-12-03" -> "3 Ara" (tasarım sistemi §8: gün sayı, ay üç harf). */
export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `${day} ${SHORT_MONTHS[month - 1]}`;
}

/** Bugün ve dün adıyla, daha eskisi "3 Ara" biçiminde; `today` İstanbul'daki bugün (YYYY-MM-DD). */
export function formatEntryDay(createdAt: string, today: string): string {
  const day = istanbulDateOf(createdAt);
  if (day === today) return 'Bugün';
  if (day === previousDay(today)) return 'Dün';
  return formatShortDate(day);
}

/** Akış kartında "Bugün · 14:30". */
export function formatEntryWhen(createdAt: string, today: string): string {
  return `${formatEntryDay(createdAt, today)} · ${istanbulTimeOf(createdAt)}`;
}
