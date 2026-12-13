// 05 · GNL-4.4-T2 ve 06 · GNL-4.5-T1: Günlük takviminde günlerin program durumu.
// Kaynak divizyon-veri #227: gunluk.my_entry_calendar(p_month). Yalnız oturumdaki kişinin günleri döner; ayın her günü
// için bir satır, program başlangıcından önceki günler hariç (AC6). Kurallar: divizyon-veri docs/gunluk/takvim-sayaci.md.
// Bugün de geçen günlerden sayılır: bugün kayıt yoksa "missed" döner (ekip kararı, 12 Aralık).
// Fonksiyonun sayaç kolonları burada okunmaz: sayaç Profil'de (GNL-4.6 AC1, revize).

import { dateKey, type MonthRef } from '../calendar/calendar-grid';
import { supabase } from '../lib/supabase';

/** entry: kayıt bırakılmış program günü · missed: kayıt bırakılmamış geçmiş program günü · off_program · future */
export type DayStatus = 'entry' | 'missed' | 'off_program' | 'future';

const DAY_STATUSES: readonly string[] = ['entry', 'missed', 'off_program', 'future'] satisfies DayStatus[];

export type CalendarDay = {
  status: DayStatus;
  /** Program günüyse "Gün N"deki N (programın ilk günü 1, PO 7 Aralık); değilse null. */
  programDayNo: number | null;
};

export type MonthCalendar = {
  /** Gün ("YYYY-MM-DD") → durum. */
  days: Map<string, CalendarDay>;
  /**
   * Ayın gösterilen ilk günü: program bu ay başladıysa başlangıç günü, önce başladıysa ayın 1'i. Ay için hiç satır
   * dönmediyse null (ay tamamen program öncesinde ya da hiç program günü yok; ikisi ayırt edilemez).
   */
  firstDay: string | null;
};

type CalendarRow = { calendar_day: string; status: string; program_day_no: number | null };

function isDayStatus(value: string): value is DayStatus {
  return DAY_STATUSES.includes(value);
}

export async function fetchEntryCalendar(month: MonthRef): Promise<MonthCalendar> {
  const { data, error } = await supabase.schema('gunluk').rpc('my_entry_calendar', { p_month: dateKey(month, 1) });
  if (error) throw error;
  // Üretilen veritabanı tipleri henüz yok (record-types.ts); satır biçimi #227'deki fonksiyonun dönüşü.
  const rows = (data ?? []) as CalendarRow[];

  const days = new Map<string, CalendarDay>();
  for (const row of rows) {
    if (!isDayStatus(row.status)) throw new Error(`Bilinmeyen takvim durumu: ${row.status}`);
    days.set(row.calendar_day, { status: row.status, programDayNo: row.program_day_no });
  }
  return { days, firstDay: rows[0]?.calendar_day ?? null };
}

/**
 * Önceki aya geçilebilir mi? Yalnız program bu aydan önce başladıysa (AC6: program öncesine gidilemez).
 * calendar null: durum okunamadı; geçiş kısıtlanmaz, takvim durum bilgisi olmadan çalışmaya devam eder.
 */
export function canGoToPreviousMonth(month: MonthRef, calendar: MonthCalendar | null): boolean {
  return calendar === null || calendar.firstDay === dateKey(month, 1);
}

/** Gün program başlangıcından önce mi? Takvimde gösterilmez (AC6). */
export function isBeforeProgram(date: string, calendar: MonthCalendar | null): boolean {
  return calendar?.firstDay != null && date < calendar.firstDay;
}
