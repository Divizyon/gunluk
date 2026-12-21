// Bugün · durum kartları (revizyon task 09): kayıt serisi ve sprint ilerlemesi.
// Yalnız program günleri sayılır: hafta sonu ve tatil seriyi bozmaz, sprint günlerine girmez.
// Yeni tablo yok: ortak.events (program günleri), ortak.sprints, gunluk.entries (kişinin kendi kayıtları).
// Görev kartı yok: "görev" verisinin kaynağı karar bekliyor (dökümandaki açık soru 2).

import { istanbulDateOf } from '../lib/istanbul-time';
import { supabase } from '../lib/supabase';

export type TodayStatus = {
  /** Üst üste kayıt bırakılan program günü; bugün henüz yazılmadıysa dünden geriye sayılır. */
  streak: number;
  /** Bugün program günü ve kayıt bırakıldı mı? (Seri bugünü de içeriyor mu.) */
  recordedToday: boolean;
  /** Son program gününde kayıt yoksa seri ara vermiş sayılır (suçlamayan dil). */
  paused: boolean;
  sprint: { name: string; day: number; total: number } | null;
};

/** Seri için geriye bakılan en uzun süre (gün). */
const LOOKBACK_DAYS = 120;

export function streakFrom(programDays: readonly string[], recorded: ReadonlySet<string>, today: string) {
  const past = programDays.filter((day) => day <= today).sort().reverse();
  let index = 0;
  // Bugün program günü ama henüz yazılmadıysa seri bozulmuş sayılmaz; dünden sayılır.
  if (past[0] === today && !recorded.has(today)) index = 1;
  let streak = 0;
  while (index < past.length && recorded.has(past[index])) {
    streak += 1;
    index += 1;
  }
  const last = past[0] === today && !recorded.has(today) ? past[1] : past[0];
  return { streak, recordedToday: recorded.has(today), paused: last !== undefined && !recorded.has(last) };
}

export async function fetchTodayStatus(): Promise<TodayStatus> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const me = sessionData.session?.user.id;
  if (!me) throw new Error('Durum için oturum gerekli.');
  const today = istanbulDateOf(new Date().toISOString());
  const since = new Date(Date.now() - LOOKBACK_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const [events, entries, sprints] = await Promise.all([
    supabase
      .schema('ortak')
      .from('events')
      .select('starts_at')
      .eq('kind', 'program_gunu')
      .overrideTypes<{ starts_at: string }[], { merge: false }>(),
    supabase
      .schema('gunluk')
      .from('entries')
      .select('created_at')
      .eq('user_id', me)
      .gte('created_at', since)
      .overrideTypes<{ created_at: string }[], { merge: false }>(),
    supabase
      .schema('ortak')
      .from('sprints')
      .select('name, starts_on, ends_on')
      .lte('starts_on', today)
      .gte('ends_on', today)
      .order('starts_on', { ascending: false })
      .limit(1)
      .overrideTypes<{ name: string; starts_on: string; ends_on: string }[], { merge: false }>(),
  ]);
  if (events.error) throw events.error;
  if (entries.error) throw entries.error;
  if (sprints.error) console.error('Bugün: sprint okunamadı', sprints.error);

  const programDays = [...new Set(events.data.map((row) => istanbulDateOf(row.starts_at)))].sort();
  const recorded = new Set(entries.data.map((row) => istanbulDateOf(row.created_at)));
  const streak = streakFrom(programDays, recorded, today);

  const current = sprints.error ? undefined : sprints.data[0];
  let sprint: TodayStatus['sprint'] = null;
  if (current) {
    const inSprint = programDays.filter((day) => day >= current.starts_on && day <= current.ends_on);
    const elapsed = inSprint.filter((day) => day <= today).length;
    if (inSprint.length > 0) sprint = { name: current.name, day: elapsed, total: inSprint.length };
  }

  return { ...streak, sprint };
}
