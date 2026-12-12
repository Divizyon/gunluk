// 02 · GNL-5.1-T2 · Akış kartının görsel özeti: ilk görselin küçük hali ve görsel sayısı.
// Akıştaki bütün kayıtların görselleri tek sorguyla okunur (kart başına ayrı sorgu yok) ve ilk görseller tek
// istekle imzalanır. Dosyalar yalnızca imzalı URL ile alınır (AGENTS.md); bucket özeldir.
// Görseller ek bilgidir: sorgu ya da imza başarısız olursa kartlar yine gösterilir, yalnız görsel alanı boş kalır
// (ör. okuma izni migration'ı dev'e henüz uygulanmamışsa: 42501).

import { supabase } from '../lib/supabase';

const IMAGE_BUCKET = 'entry-images';

/** İmzalı URL'nin geçerlilik süresi (saniye): akış açıkken küçük resimler yeniden yüklenebilsin. */
const SIGNED_URL_SECONDS = 60 * 60;

export type ImageRow = { entry_id: string; storage_path: string; position: number };

/** Kartın görsel özeti. `thumbnailUri` imza alınamadıysa null: sayı yine gösterilir. */
export type FeedImages = { count: number; thumbnailUri: string | null };

export const NO_IMAGES: FeedImages = { count: 0, thumbnailUri: null };

/** Kayıt başına görsel sayısı ve ilk görselin (en küçük sıra) yolu. Görseli olmayan kayıt haritada yoktur. */
export function summarizeImages(rows: readonly ImageRow[]): Map<string, { count: number; firstPath: string }> {
  const byEntry = new Map<string, { count: number; first: ImageRow }>();
  for (const row of rows) {
    const current = byEntry.get(row.entry_id);
    if (!current) {
      byEntry.set(row.entry_id, { count: 1, first: row });
    } else {
      current.count += 1;
      if (row.position < current.first.position) current.first = row;
    }
  }
  return new Map(
    [...byEntry].map(([id, { count, first }]) => [id, { count, firstPath: first.storage_path }]),
  );
}

/** Verilen kayıtların görsellerini getirir. Hata kaydedilir, boş harita döner; akış açılmaya devam eder. */
export async function fetchFeedImages(entryIds: readonly string[]): Promise<Map<string, FeedImages>> {
  const result = new Map<string, FeedImages>();
  if (entryIds.length === 0) return result;
  try {
    const { data, error } = await supabase
      .schema('gunluk')
      .from('entry_images')
      .select('entry_id, storage_path, position')
      .in('entry_id', [...entryIds])
      .overrideTypes<ImageRow[], { merge: false }>();
    if (error) throw error;

    const summaries = summarizeImages(data);
    const ids = [...summaries.keys()];
    let signedUrls: (string | null)[] = ids.map(() => null);
    try {
      const signing = await supabase.storage.from(IMAGE_BUCKET).createSignedUrls(
        ids.map((id) => summaries.get(id)?.firstPath ?? ''),
        SIGNED_URL_SECONDS,
      );
      if (signing.error) throw signing.error;
      // createSignedUrls istek sırasını korur; imzalanamayan dosya için küçük resim gösterilmez.
      signedUrls = signing.data.map((item) => (item.error ? null : item.signedUrl));
    } catch (signError) {
      console.error('Akış: küçük resimler imzalanamadı', signError);
    }
    ids.forEach((id, i) => {
      result.set(id, { count: summaries.get(id)?.count ?? 0, thumbnailUri: signedUrls[i] ?? null });
    });
  } catch (error) {
    console.error('Akış: kayıt görselleri yüklenemedi', error);
  }
  return result;
}
