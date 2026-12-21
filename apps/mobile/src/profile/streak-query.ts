// Profil'deki seri (ateş) ve son ayların katılım grafiği. Seri: kişinin bugüne (bugün henüz kaydı yoksa düne) kadar kesintisiz kayıt bıraktığı gün sayısı.
// Yalnız kendi kayıtları okunur: RLS başkalarınınkini de açar, user_id filtresini biz koyarız.
import { istanbulDateOf } from '../lib/istanbul-time';
import { supabase } from '../lib/supabase';

const LOOKBACK_DAYS = 180;

export type Streak = { days: number; recordedToday: boolean };
/**
 * Bir ay ('YYYY-MM'): kaç farklı günde kayıt bırakıldı (`days`), hangi günlerde (`recorded`, ayın günü 1–31),
 * ayın kaç gün çektiği (`length`) ve bu aysa bugünün günü (`today`; geçmiş aylarda null).
 */
export type MonthActivity = { month: string; days: number; recorded: number[]; length: number; today: number | null };
export type Activity = Streak & { months: MonthActivity[] };

export const ACTIVITY_MONTHS = 6;

function shiftDay(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

export function streakOf(days: ReadonlySet<string>, today: string): Streak {
  const recordedToday = days.has(today);
  let day = recordedToday ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(day)) {
    count += 1;
    day = shiftDay(day, -1);
  }
  return { days: count, recordedToday };
}

/** Bu ay dahil son `count` ayın kayıtlı gün sayıları, eskiden yeniye. */
export function monthsOf(days: ReadonlySet<string>, todayDate: string, count: number): MonthActivity[] {
  const [y, m] = todayDate.split('-').map(Number);
  const months: MonthActivity[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(Date.UTC(y, m - 1 - i, 1));
    const length = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    const today = i === 0 ? Number(todayDate.slice(8, 10)) : null;
    months.push({ month: date.toISOString().slice(0, 7), days: 0, recorded: [], length, today });
  }
  for (const day of days) {
    const entry = months.find((item) => day.startsWith(item.month));
    if (entry) {
      entry.days += 1;
      entry.recorded.push(Number(day.slice(8, 10)));
    }
  }
  return months;
}

export async function fetchStreak(): Promise<Activity> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const userId = sessionData.session?.user.id;
  if (!userId) throw new Error('Profil için oturum gerekli.');
  const since = new Date(Date.now() - LOOKBACK_DAYS * 86400000).toISOString();
  const { data, error } = await supabase
    .schema('gunluk')
    .from('entries')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', since)
    .limit(3000)
    .overrideTypes<{ created_at: string }[], { merge: false }>();
  if (error) throw error;
  const days = new Set(data.map((row) => istanbulDateOf(row.created_at)));
  const today = istanbulDateOf(new Date().toISOString());
  return { ...streakOf(days, today), months: monthsOf(days, today, ACTIVITY_MONTHS) };
}
