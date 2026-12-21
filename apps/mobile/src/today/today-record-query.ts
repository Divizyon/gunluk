// Bugün · "Bugünü kaydet" (revizyon task 08): bugün kayıt bırakıldı mı, bugün program günü mü?
// Gün İstanbul saatine göre. Yeni tablo yok: gunluk.entries (kişinin kendi kayıtları) ve ortak.events (program günleri).

import { istanbulDateOf } from '../lib/istanbul-time';
import { supabase } from '../lib/supabase';

export type TodayRecordState = {
  hasRecordToday: boolean;
  /** Program günleri okunamadıysa null: alan program günü diliyle gösterilir. */
  isProgramDay: boolean | null;
  today: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;

/** İstanbul gününün başı ve sonu (UTC ISO). */
function dayRange(date: string): { from: string; to: string } {
  const start = Date.parse(`${date}T00:00:00Z`) - ISTANBUL_OFFSET_MS;
  return { from: new Date(start).toISOString(), to: new Date(start + DAY_MS).toISOString() };
}

export async function fetchTodayRecordState(): Promise<TodayRecordState> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const me = sessionData.session?.user.id;
  if (!me) throw new Error('Bugünün kaydı için oturum gerekli.');
  const today = istanbulDateOf(new Date().toISOString());
  const { from, to } = dayRange(today);

  const [entries, programDay] = await Promise.all([
    supabase
      .schema('gunluk')
      .from('entries')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', me)
      .gte('created_at', from)
      .lt('created_at', to),
    supabase
      .schema('ortak')
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('kind', 'program_gunu')
      .gte('starts_at', from)
      .lt('starts_at', to),
  ]);
  if (entries.error) throw entries.error;
  if (programDay.error) console.error('Bugün: program günü okunamadı', programDay.error);

  return {
    hasRecordToday: (entries.count ?? 0) > 0,
    isProgramDay: programDay.error ? null : (programDay.count ?? 0) > 0,
    today,
  };
}

// Günün sorusu: Stil ve mood önerisindeki sorular (revizyon dökümanı, task 30); günden güne sırayla değişir.
const QUESTIONS = ['Bugün neyi başardın?', 'Dün bilmediğin neyi bugün biliyorsun?', 'Bugün hangi zorluğu aştın?'];

export function questionOfDay(date: string): string {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY_MS);
  return QUESTIONS[day % QUESTIONS.length];
}
