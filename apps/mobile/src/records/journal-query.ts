// 03 · GNL-4.1-T2 · Günlüğüm sayfası: Kayıtlarım sorgusu (fetchMyRecords) + gün numarası + ilk görselin küçük resmi.
// Kayıt sorgusu değişmez; bu dosya bir sayfa geldikten sonra iki ek sorguyu sayfa başına bir kez yapar (kart başına
// sorgu yok):
//   - Program günü numaraları: tüm program günleri tek sorguyla okunur, numara record-context.ts'deki kuralla
//     (programDayNumber, PO 7 Aralık) hesaplanır.
//   - Görseller: sayfadaki kayıtların görsel satırları tek sorguyla, her kaydın ilk görseli tek imza isteğiyle.
// İki ek bilgi de okunamazsa liste yine açılır: gün numarasız, kart görselsiz (hata kaydedilir).

import { supabase } from '../lib/supabase';
import { fetchMyRecords } from './my-records-query';
import { programDayNumber } from './record-context';
import type { RecordKind, RecordSummary } from './record-types';

const IMAGE_BUCKET = 'entry-images';

/** Küçük resim bağlantısının geçerlilik süresi (saniye); detaydaki görsellerle aynı. */
const SIGNED_URL_SECONDS = 60 * 60;

/** Günlüğüm kartının ihtiyaç duyduğu alanlar: kayıt özeti + görsel özeti. */
export type JournalRecord = RecordSummary & {
  /** İlk görselin imzalı bağlantısı; görsel yoksa ya da okunamadıysa null. */
  thumbnailUri: string | null;
  /** Kayıttaki görsel sayısı (okunamadıysa 0). */
  imageCount: number;
};

export type JournalPage = {
  records: JournalRecord[];
  nextCursor: string | null;
};

type ImageRow = { entry_id: string; storage_path: string; position: number };
type ProgramDayRow = { id: number; starts_at: string };

/** program_day_id → programın başından itibaren gün numarası. */
async function fetchProgramDayNumbers(ids: readonly number[]): Promise<Map<number, number>> {
  const numbers = new Map<number, number>();
  if (ids.length === 0) {
    return numbers;
  }
  const { data, error } = await supabase
    .schema('ortak')
    .from('events')
    .select('id, starts_at')
    .eq('kind', 'program_gunu')
    .overrideTypes<ProgramDayRow[], { merge: false }>();
  if (error) {
    throw error;
  }
  const allStarts = data.map((row) => row.starts_at);
  for (const row of data) {
    if (!ids.includes(row.id)) continue;
    const number = programDayNumber(allStarts, row.starts_at);
    if (number !== null) numbers.set(row.id, number);
  }
  return numbers;
}

/** entry_id → { ilk görselin bağlantısı, görsel sayısı }. */
async function fetchImageSummaries(
  entryIds: readonly string[],
): Promise<Map<string, { uri: string | null; count: number }>> {
  const summaries = new Map<string, { uri: string | null; count: number }>();
  if (entryIds.length === 0) {
    return summaries;
  }
  const { data, error } = await supabase
    .schema('gunluk')
    .from('entry_images')
    .select('entry_id, storage_path, position')
    .in('entry_id', entryIds)
    .order('position')
    .overrideTypes<ImageRow[], { merge: false }>();
  if (error) {
    throw error;
  }

  // Satırlar position sırasıyla gelir: bir kaydın ilk gördüğümüz satırı ilk görselidir.
  const firstPaths = new Map<string, string>();
  for (const row of data) {
    const current = summaries.get(row.entry_id);
    summaries.set(row.entry_id, { uri: null, count: (current?.count ?? 0) + 1 });
    if (!firstPaths.has(row.entry_id)) firstPaths.set(row.entry_id, row.storage_path);
  }
  if (firstPaths.size === 0) {
    return summaries;
  }

  const entries = [...firstPaths.entries()];
  const { data: signed, error: signError } = await supabase.storage.from(IMAGE_BUCKET).createSignedUrls(
    entries.map(([, path]) => path),
    SIGNED_URL_SECONDS,
  );
  if (signError) {
    throw signError;
  }
  // createSignedUrls istek sırasını korur. İmzalanamayan görselde küçük resim yok, sayı yine görünür.
  entries.forEach(([entryId, path], i) => {
    const url = signed[i]?.signedUrl;
    if (!url || signed[i]?.error) {
      console.error('Günlüğüm küçük resmi imzalanamadı', path, signed[i]?.error);
      return;
    }
    const summary = summaries.get(entryId);
    if (summary) summary.uri = url;
  });
  return summaries;
}

/**
 * Günlüğüm'ün bir sayfası. Seçenekler fetchMyRecords'unkiyle aynıdır (imleç ve tür filtresi).
 * Kayıt sorgusu düşerse hata fırlatır (ekran "Tekrar dene" gösterir); ek bilgiler düşerse sayfa yine döner.
 */
export async function fetchJournalPage(
  options: { cursor?: string | null; kind?: RecordKind | null } = {},
): Promise<JournalPage> {
  const page = await fetchMyRecords(options);

  const dayIds = [
    ...new Set(page.records.map((r) => r.programDayId).filter((id): id is number => id !== null)),
  ];
  const [dayNumbers, images] = await Promise.all([
    fetchProgramDayNumbers(dayIds).catch((error: unknown) => {
      console.error('Günlüğüm program günleri okunamadı', error);
      return new Map<number, number>();
    }),
    fetchImageSummaries(page.records.map((r) => r.id)).catch((error: unknown) => {
      console.error('Günlüğüm görselleri okunamadı', error);
      return new Map<string, { uri: string | null; count: number }>();
    }),
  ]);

  return {
    nextCursor: page.nextCursor,
    records: page.records.map((record) => {
      const image = images.get(record.id);
      return {
        ...record,
        programDay: record.programDayId === null ? null : (dayNumbers.get(record.programDayId) ?? null),
        thumbnailUri: image?.uri ?? null,
        imageCount: image?.count ?? 0,
      };
    }),
  };
}
