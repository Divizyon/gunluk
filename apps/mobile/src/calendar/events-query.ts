// Takvim verisi (tasarım: "Takvim"): ortak.events'ten bir ayın etkinlikleri. Oturum açan herkes okur.
// Program günü işaretleri (kind = program_gunu) etkinlik değildir; takvimde gösterilmez.
// Şemada yer (konum) ve "etkinlikten kayıt" bağı henüz yok; tasarımdaki o alanlar veri gelince eklenir.

import { istanbulDateOf, istanbulMonthStartUtc, istanbulTimeOf } from '../lib/istanbul-time';
import { supabase } from '../lib/supabase';
import { addMonths, type MonthRef } from './calendar-grid';

export type CalendarEvent = {
  id: number;
  title: string;
  /** Etkinliğin İstanbul'daki günü, YYYY-MM-DD. */
  day: string;
  /** "14:00 – 16:00" (bitiş yoksa yalnız "14:00"). */
  timeRange: string;
};

type EventRow = { id: number; title: string; starts_at: string; ends_at: string | null };

export function formatTimeRange(startsAt: string, endsAt: string | null): string {
  const start = istanbulTimeOf(startsAt);
  return endsAt === null ? start : `${start} – ${istanbulTimeOf(endsAt)}`;
}

export async function fetchEvents(month: MonthRef): Promise<CalendarEvent[]> {
  const next = addMonths(month, 1);
  const { data, error } = await supabase
    .schema('ortak')
    .from('events')
    .select('id, title, starts_at, ends_at')
    .neq('kind', 'program_gunu')
    .gte('starts_at', istanbulMonthStartUtc(month.year, month.month))
    .lt('starts_at', istanbulMonthStartUtc(next.year, next.month))
    .order('starts_at', { ascending: true })
    .overrideTypes<EventRow[], { merge: false }>();
  if (error) throw error;

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    day: istanbulDateOf(row.starts_at),
    timeRange: formatTimeRange(row.starts_at, row.ends_at),
  }));
}
