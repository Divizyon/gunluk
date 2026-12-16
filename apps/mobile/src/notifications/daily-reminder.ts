// 04 · GNL-7.1-T1, 08 · GNL-7.6-T1: Program günlerinde kişinin seçtiği saatte (varsayılan 18:00, İstanbul) yerel
// kayıt hatırlatması kurar ve iptal eder.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import { fetchEntryCalendar } from '../gunluk/entry-calendar-query';
import { istanbulDateOf } from '../lib/istanbul-time';
import { supabase } from '../lib/supabase';
import { todayInIstanbul } from '../records/record-date';
import { ensureNotificationChannel, PUSH_SUPPORTED, readPermission } from './push-registration';
import {
  DEFAULT_REMINDER_HOUR,
  entryRemindersEnabled,
  planReminderDays,
  REMINDER_HORIZON_DAYS,
  REMINDER_ID_PREFIX,
  reminderId,
  reminderTime,
  reminderHourOf,
  todayReminderAt,
} from './reminder-plan';
import type { ReminderHour } from './reminder-plan';

const TITLE = 'Divizyon Günlüğü';
const BODY = 'Bugün henüz kayıt bırakmadın. Ne yaşadın, sana ne kattı merak ediyorum?';
const ANDROID_CHANNEL_ID = 'default';
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;
// Bugün için kurulan hatırlatmanın günü ve zamanı; saat değişince aynı gün ikinci hatırlatma gitmesin diye tutulur.
const TODAY_RECORD_KEY = 'daily-reminder-today';

// Kurma ve iptal işleri sırayla çalışır (biri bitmeden diğeri başlamaz): kayıt sonrası iptal ya da çıkış,
// yarıda kalan bir kurmanın üstüne binip bildirimi geri bırakamaz.
let queue: Promise<void> = Promise.resolve();
let syncQueued = false;
// Kayıt bırakılan gün; sunucu takvimi henüz güncellenmemiş olsa da o günün hatırlatması kurulmaz.
let entrySavedOn: string | null = null;

function enqueue(job: () => Promise<void>): Promise<void> {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
}

async function fetchProgramDays(year: number, month: number, day: number): Promise<string[]> {
  const startIso = new Date(Date.UTC(year, month - 1, day) - ISTANBUL_OFFSET_MS).toISOString();
  const endIso = new Date(Date.UTC(year, month - 1, day + REMINDER_HORIZON_DAYS) - ISTANBUL_OFFSET_MS).toISOString();
  const { data, error } = await supabase
    .schema('ortak')
    .from('events')
    .select('starts_at')
    .eq('kind', 'program_gunu')
    .gte('starts_at', startIso)
    .lt('starts_at', endIso)
    .overrideTypes<{ starts_at: string }[], { merge: false }>();
  if (error) throw error;
  return data.map((row) => istanbulDateOf(row.starts_at));
}

// oturum/membership.ts'teki fetchIsActive ile aynı kural; o dosya OturumSaglayici'yi içe aktardığı için buradan
// kullanılırsa döngüsel içe aktarma oluşur (OturumSaglayici → daily-reminder → membership → OturumSaglayici).
async function fetchIsActive(userId: string): Promise<boolean> {
  const { data, error } = await supabase.schema('ortak').from('users').select('is_active').eq('id', userId).maybeSingle();
  if (error) throw new Error(`Üyelik durumu okunamadı: ${error.message}`);
  return data?.is_active !== false;
}

// Saat kolonu dev'e henüz uygulanmadıysa PostgREST'in "kolon yok" kodları.
const MISSING_COLUMN_CODES = new Set(['42703', 'PGRST204']);

// GNL-7.5-T1, GNL-7.6-T1: kayıt hatırlatması açık mı ve hangi saatte. Tercih hesaba bağlıdır
// (gunluk.notification_preferences); satır yoksa açık ve saat 18 sayılır.
async function fetchReminderPreferences(userId: string): Promise<{ enabled: boolean; hour: ReminderHour }> {
  const preferences = supabase.schema('gunluk').from('notification_preferences');
  const withHour = await preferences
    .select('entry_reminders, reminder_hour')
    .eq('user_id', userId)
    .maybeSingle();
  if (withHour.error?.code && MISSING_COLUMN_CODES.has(withHour.error.code)) {
    const { data, error } = await preferences.select('entry_reminders').eq('user_id', userId).maybeSingle();
    return { enabled: entryRemindersEnabled(data, error), hour: DEFAULT_REMINDER_HOUR };
  }
  return { enabled: entryRemindersEnabled(withHour.data, withHour.error), hour: reminderHourOf(withHour.data) };
}

// Okunamazsa kayıt yok sayılır; hatırlatma kurulmaya devam eder.
async function readTodayRecord(today: string): Promise<number | null> {
  try {
    const raw = await AsyncStorage.getItem(TODAY_RECORD_KEY);
    if (raw === null) return null;
    const record = JSON.parse(raw) as { day?: unknown; at?: unknown };
    return record.day === today && typeof record.at === 'number' ? record.at : null;
  } catch {
    return null;
  }
}

async function clearScheduledDailyReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const item of scheduled) {
    if (item.identifier.startsWith(REMINDER_ID_PREFIX)) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  }
}

async function doSync(userId: string): Promise<void> {
  try {
    if (!(await readPermission()).granted) {
      // İzin yokken hatırlatma kurulmaz; önceden kurulmuş olanlar da kalmaz, yoksa izin sonradan açılınca (kişi
      // hatırlatmayı bu arada kapatmış olsa bile) eşitleme çalışana kadar çalabilir.
      await clearScheduledDailyReminders();
      return;
    }
    if (!(await fetchIsActive(userId))) {
      await clearScheduledDailyReminders();
      await AsyncStorage.removeItem(TODAY_RECORD_KEY);
      return;
    }
    const { enabled, hour } = await fetchReminderPreferences(userId);
    // Kapatılınca bugünün kaydı silinmez: bugün hatırlatma gittiyse yeniden açılınca aynı gün ikincisi kurulmaz.
    if (!enabled) {
      await clearScheduledDailyReminders();
      return;
    }

    const now = new Date();
    const today = todayInIstanbul(now);
    const [year, month, day] = today.split('-').map(Number);
    const [programDays, calendar] = await Promise.all([
      fetchProgramDays(year, month, day),
      fetchEntryCalendar({ year, month }),
    ]);
    const hasEntryToday = entrySavedOn === today || calendar.days.get(today)?.status === 'entry';
    const previousTodayAt = await readTodayRecord(today);
    const days = planReminderDays({ programDays, today, now, hasEntryToday, hour, previousTodayAt });
    const todayAt = todayReminderAt({ today, now, hour, previousTodayAt });
    const timeOf = (targetDay: string): number =>
      targetDay === today && todayAt !== null ? todayAt : reminderTime(targetDay, hour).getTime();

    await ensureNotificationChannel();
    await clearScheduledDailyReminders();
    for (const targetDay of days) {
      await Notifications.scheduleNotificationAsync({
        identifier: reminderId(targetDay),
        content: { title: TITLE, body: BODY },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(timeOf(targetDay)),
          channelId: ANDROID_CHANNEL_ID,
        },
      });
    }
    if (days.includes(today)) {
      await AsyncStorage.setItem(TODAY_RECORD_KEY, JSON.stringify({ day: today, at: timeOf(today) }));
    }
  } catch (error: unknown) {
    console.error('Günlük hatırlatma kurulamadı', error);
  }
}

/**
 * Oturumdaki etkin katılımcının ufuktaki program günü hatırlatmalarını yerel olarak yeniler.
 * Kayıt hatırlatması tercihi kapalıysa kurulu hatırlatmaları siler (GNL-7.5-T1). Tercih değişince de çağrılmalı.
 */
export function syncDailyReminders(userId: string): Promise<void> {
  if (!PUSH_SUPPORTED) return Promise.resolve();
  // Sırada başlamamış bir kurma varsa ikincisi eklenmez; o iş zaten güncel veriyi okuyacak.
  if (syncQueued) return queue;
  syncQueued = true;
  return enqueue(async () => {
    syncQueued = false;
    await doSync(userId);
  });
}

/** Bugünkü program günü hatırlatmasını iptal eder (kayıt bırakılınca çağrılır). */
export function cancelTodayReminder(): Promise<void> {
  if (!PUSH_SUPPORTED) return Promise.resolve();
  const today = todayInIstanbul();
  entrySavedOn = today;
  return enqueue(async () => {
    try {
      await Notifications.cancelScheduledNotificationAsync(reminderId(today));
    } catch (error: unknown) {
      console.error('Bugünkü günlük hatırlatma iptal edilemedi', error);
    }
  });
}

/** Kurulmuş tüm günlük hatırlatmaları iptal eder (çıkışta ve oturum kapanınca çağrılır). */
export function cancelAllDailyReminders(): Promise<void> {
  if (!PUSH_SUPPORTED) return Promise.resolve();
  entrySavedOn = null;
  return enqueue(async () => {
    try {
      await clearScheduledDailyReminders();
      await AsyncStorage.removeItem(TODAY_RECORD_KEY);
    } catch (error: unknown) {
      console.error('Günlük hatırlatmalar iptal edilemedi', error);
    }
  });
}
