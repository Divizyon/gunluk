// Bugün · selamlama (revizyon task 05): kişinin adı, bugünün program günü sırası, sprinti ve ekibi.
// Yeni tablo yok: ortak.users, ortak.events (program günleri), ortak.sprints, ortak.squad_members + ortak.squads.
// Program günü numarası kayıt detayıyla aynı kuralla hesaplanır (programDayNumber: programın başından itibaren).
// Parçalardan biri okunamazsa selamlama yine çıkar; o parça gösterilmez, hata kaydedilir.

import { istanbulDateOf } from '../lib/istanbul-time';
import { supabase } from '../lib/supabase';

export type Greeting = {
  firstName: string | null;
  /** Bugünün program günü sırası; bugün program günü değilse null. */
  programDay: number | null;
  /** Program günleri okunamadıysa true: "program dışı" denmez, gün etiketi gizlenir. */
  programDayUnknown: boolean;
  sprintName: string | null;
  squadName: string | null;
};

type SquadRow = { member_role: 'uye' | 'mentor'; squads: { name: string } | null };

async function part<T>(label: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    console.error(`Bugün: ${label} okunamadı`, error);
    return fallback;
  }
}

export async function fetchGreeting(): Promise<Greeting> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const me = sessionData.session?.user.id;
  if (!me) throw new Error('Selamlama için oturum gerekli.');
  const today = istanbulDateOf(new Date().toISOString());
  const ortak = () => supabase.schema('ortak');

  const [firstName, days, sprintName, squadName] = await Promise.all([
    part(
      'ad',
      async () => {
        const { data, error } = await ortak().from('users').select('name').eq('id', me).maybeSingle<{ name: string }>();
        if (error) throw error;
        return data?.name ?? null;
      },
      null,
    ),
    part<string[] | null>(
      'program günleri',
      async () => {
        const { data, error } = await ortak()
          .from('events')
          .select('starts_at')
          .eq('kind', 'program_gunu')
          .overrideTypes<{ starts_at: string }[], { merge: false }>();
        if (error) throw error;
        return [...new Set(data.map((row) => istanbulDateOf(row.starts_at)))].sort();
      },
      null,
    ),
    part(
      'sprint',
      async () => {
        const { data, error } = await ortak()
          .from('sprints')
          .select('name, starts_on, ends_on')
          .lte('starts_on', today)
          .gte('ends_on', today)
          .order('starts_on', { ascending: false })
          .limit(1)
          .overrideTypes<{ name: string }[], { merge: false }>();
        if (error) throw error;
        return data[0]?.name ?? null;
      },
      null,
    ),
    part(
      'ekip',
      async () => {
        const { data, error } = await ortak()
          .from('squad_members')
          .select('member_role, squads(name)')
          .eq('user_id', me)
          .is('left_on', null)
          .overrideTypes<SquadRow[], { merge: false }>();
        if (error) throw error;
        // Üye olduğu ekip, mentor olduğu ekipten önce gelir (Profil'le aynı kural).
        const sorted = [...data].sort((a, b) => (a.member_role === 'uye' ? -1 : 1) - (b.member_role === 'uye' ? -1 : 1));
        return sorted[0]?.squads?.name ?? null;
      },
      null,
    ),
  ]);

  const index = days ? days.indexOf(today) : -1;
  return {
    firstName,
    programDay: index === -1 ? null : index + 1,
    programDayUnknown: days === null,
    sprintName,
    squadName,
  };
}

/** Günün saatine göre hitap (İstanbul saati). */
export function salutationAt(hour: number): string {
  if (hour >= 5 && hour < 11) return 'Günaydın';
  if (hour >= 11 && hour < 18) return 'İyi günler';
  if (hour >= 18 && hour < 23) return 'İyi akşamlar';
  return 'İyi geceler';
}

// Stil ve mood önerisindeki cümleler (revizyon dökümanı, task 30); ekip kararıyla metin dosyasına taşınacak.
const MORNING_LINES = ['Yeni bir gün, yeni bir adım.', 'Bugün neyi ileri taşıyorsun?'];
const LATER_LINES = ['Bugün ne yaşadın?', 'Bugün neyi ileri taşıdın?'];

/** Sabah ilk cümle öne çıkar, gün içinde ikincisi; ikisi de günden güne yer değiştirir. */
export function greetingLine(hour: number, date: string): string {
  const lines = hour >= 5 && hour < 11 ? MORNING_LINES : LATER_LINES;
  const day = Number(date.slice(8, 10));
  return lines[day % 2 === 0 ? 0 : 1];
}

/** İstanbul saati (0–23). */
export function istanbulHour(now: Date = new Date()): number {
  return (now.getUTCHours() + 3) % 24;
}
