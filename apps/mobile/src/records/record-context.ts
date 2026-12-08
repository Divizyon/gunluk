// 23 · GNL-1.2-T4 · Kayıt detayının bağlamı: program günü sırası ve sprint adı.
// Kayıt satırında yalnız kimlikler vardır (program_day_id → ortak.events, sprint_id → ortak.sprints; divizyon-veri
// #31). Adlar ortak veriden ayrı sorguyla okunur; oturum açan herkes bu tabloları okur.
// Okunamayan parça kayıt detayını bozmaz: o parça gösterilmez, hata kaydedilir (görsellerdeki gibi).
//
// Program günü numarası (PO, 7 Aralık): programın başından itibaren sayılır; iterasyon başında 1'e dönmez
// (programın ilk günü "Gün 1"). Yalnız program günleri (kind = 'program_gunu') sayılır; program dışı günler
// numara almaz. Gün İstanbul saatine göre belirlenir. Ortak veride numara sütunu yok (ortak.events), bu yüzden
// numara burada, tüm program günleri arasındaki sıradan hesaplanır. Ortak tarafa numara sütunu eklenirse bu
// hesap kalkıp sütun okunur. Bu kural yalnız programDayNumber'da ve fetchProgramDay'dedir.

import type { SupabaseClient } from '@supabase/supabase-js';

/** Türkiye 2016'dan beri yaz saati uygulamıyor: İstanbul her zaman UTC+3. */
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;

function istanbulDay(timestamp: string): string {
  const ms = Date.parse(timestamp);
  if (Number.isNaN(ms)) {
    throw new Error('Program günü zamanı okunamadı.');
  }
  return new Date(ms + ISTANBUL_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Tüm program günlerinin (starts_at) arasında hedef günün sırası, 1'den başlar. Aynı İstanbul gününe düşen
 * tekrarlar (veri hatası) tek gün sayılır. Hedef günü listede yoksa null.
 */
export function programDayNumber(startsAtList: readonly string[], targetStartsAt: string): number | null {
  const days = [...new Set(startsAtList.map(istanbulDay))].sort();
  const index = days.indexOf(istanbulDay(targetStartsAt));
  return index === -1 ? null : index + 1;
}

export type RecordContext = {
  /** Program günü sırası ("12. gün"); program dışı gün ya da okunamadıysa null. */
  programDay: number | null;
  /** Sprint adı; sprint yoksa ya da okunamadıysa null. */
  sprintName: string | null;
};

type EventRow = { starts_at: string };
type SprintRow = { name: string };

async function fetchProgramDay(client: SupabaseClient, programDayId: number): Promise<number | null> {
  const { data: event, error } = await client
    .schema('ortak')
    .from('events')
    .select('starts_at')
    .eq('id', programDayId)
    .maybeSingle()
    .overrideTypes<EventRow | null, { merge: false }>();
  if (error) {
    throw error;
  }
  if (!event) {
    return null;
  }

  // İterasyona bakılmaz: numara programın başından itibaren sayılır (PO, 7 Aralık).
  const { data, error: daysError } = await client
    .schema('ortak')
    .from('events')
    .select('starts_at')
    .eq('kind', 'program_gunu')
    .overrideTypes<{ starts_at: string }[], { merge: false }>();
  if (daysError) {
    throw daysError;
  }
  return programDayNumber(
    data.map((row) => row.starts_at),
    event.starts_at,
  );
}

async function fetchSprintName(client: SupabaseClient, sprintId: number): Promise<string | null> {
  const { data, error } = await client
    .schema('ortak')
    .from('sprints')
    .select('name')
    .eq('id', sprintId)
    .maybeSingle()
    .overrideTypes<SprintRow | null, { merge: false }>();
  if (error) {
    throw error;
  }
  return data?.name ?? null;
}

/** Kimlik yoksa (program dışı gün, sprint yok, #31 henüz uygulanmadı) sorgu yapılmaz. */
export async function fetchRecordContext(
  client: SupabaseClient,
  ids: { programDayId: number | null; sprintId: number | null },
): Promise<RecordContext> {
  const [programDay, sprintName] = await Promise.all([
    ids.programDayId === null
      ? null
      : fetchProgramDay(client, ids.programDayId).catch((error: unknown) => {
          console.error('Program günü okunamadı', error);
          return null;
        }),
    ids.sprintId === null
      ? null
      : fetchSprintName(client, ids.sprintId).catch((error: unknown) => {
          console.error('Sprint okunamadı', error);
          return null;
        }),
  ]);
  return { programDay, sprintName };
}
