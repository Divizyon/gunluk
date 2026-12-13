// 09 · GNL-4.6-T1: Takvimde etkinlik katılımı ve "Etkinliklerin X / Y'sine katıldın" sayısı.
// Kaynak divizyon-veri #251: gunluk.my_event_attendance(p_month) ve gunluk.my_event_attendance_summary().
// İkisi de yalnız oturumdaki kişinin verisini döner (Program İzleme görünümü katılımcıya kapalı, Tech Lead 13 Aralık).
// Durumu belli olmayan etkinlik (başlamamış, sürmekte olup kaydı olmayan, katılım alınmayan) dönmez; kartında etiket yok.
// X: Katıldı + Online; Mazeretli Y'de kalır (PO, 13 Aralık).

import { dateKey, type MonthRef } from '../calendar/calendar-grid';
import { supabase } from '../lib/supabase';

export type AttendanceStatus = 'attended' | 'online' | 'excused' | 'absent';
const ATTENDANCE_STATUSES: readonly string[] = ['attended', 'online', 'excused', 'absent'] satisfies AttendanceStatus[];

export const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  attended: 'Katıldı',
  online: 'Online',
  excused: 'Mazeretli',
  absent: 'Katılmadı',
};

export type AttendanceSummary = {
  /** Bu sprintte katıldığı (Katıldı + Online) etkinlik; bugün hiçbir sprintte değilse null. */
  sprintAttended: number | null;
  sprintEvents: number | null;
  /** Programın başından beri. */
  totalAttended: number;
  totalEvents: number;
};

// Üretilen veritabanı tipleri henüz yok (record-types.ts); satır biçimleri #251'deki fonksiyonların dönüşü.
type AttendanceRow = { event_id: number; status: string };
type SummaryRow = {
  sprint_attended: number | null;
  sprint_events: number | null;
  total_attended: number;
  total_events: number;
};

function isAttendanceStatus(value: string): value is AttendanceStatus {
  return ATTENDANCE_STATUSES.includes(value);
}

/** Ayın etkinliklerinin durumu, etkinlik kimliğine göre. */
export async function fetchEventAttendance(month: MonthRef): Promise<Map<number, AttendanceStatus>> {
  const { data, error } = await supabase.schema('gunluk').rpc('my_event_attendance', { p_month: dateKey(month, 1) });
  if (error) throw error;
  const byEvent = new Map<number, AttendanceStatus>();
  for (const row of (data ?? []) as AttendanceRow[]) {
    if (!isAttendanceStatus(row.status)) throw new Error(`Bilinmeyen katılım durumu: ${row.status}`);
    byEvent.set(row.event_id, row.status);
  }
  return byEvent;
}

export async function fetchAttendanceSummary(): Promise<AttendanceSummary> {
  const { data, error } = await supabase.schema('gunluk').rpc('my_event_attendance_summary');
  if (error) throw error;
  const row = ((data ?? []) as SummaryRow[])[0];
  if (!row) throw new Error('Katılım sayacı okunamadı: oturum yok.');
  return {
    sprintAttended: row.sprint_attended,
    sprintEvents: row.sprint_events,
    totalAttended: row.total_attended,
    totalEvents: row.total_events,
  };
}
