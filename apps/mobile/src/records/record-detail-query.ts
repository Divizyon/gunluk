// 21 · GNL-1.10-T3 · Kayıt detayı: kaydı id ile, görselleriyle birlikte getirir.
// Okuma izni RLS'tedir (gunluk.can_read_entry, divizyon-veri 20261209281400); görünmeyen kayıt null döner.
// Görsel satırları ve entry-images dosyaları aynı kuraldan geçer: kaydı okuyan görselini de okur.
// Dosyalar yalnızca imzalı URL ile alınır (AGENTS.md); bucket özeldir.

import { supabase } from '../lib/supabase';
import type { RecordDetail, RecordImage } from './record-types';
import { RECORD_COLUMNS, toSummary, type RecordRow } from './my-records-query';

const IMAGE_BUCKET = 'entry-images';

/** İmzalı URL'nin geçerlilik süresi (saniye). Ekran açıkken görsellerin yeniden yüklenebilmesi için 1 saat. */
const SIGNED_URL_SECONDS = 60 * 60;

type ImageRow = { id: string; storage_path: string; position: number };
type RecordWithImagesRow = RecordRow & { entry_images: ImageRow[] };

async function signImages(rows: ImageRow[]): Promise<RecordImage[]> {
  if (rows.length === 0) {
    return [];
  }
  const sorted = [...rows].sort((a, b) => a.position - b.position);
  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrls(
      sorted.map((r) => r.storage_path),
      SIGNED_URL_SECONDS,
    );
  if (error) {
    throw error;
  }
  // createSignedUrls istek sırasını korur; tek bir dosya imzalanamazsa o görsel atlanır, ekran açılır.
  return sorted.flatMap((row, i) => {
    const signed = data[i];
    if (!signed || signed.error || !signed.signedUrl) {
      console.error('Kayıt görseli imzalanamadı', row.storage_path, signed?.error);
      return [];
    }
    return [{ id: row.id, source: { uri: signed.signedUrl } }];
  });
}

/** Kaydı id ile getirir; bulunamazsa (erişim yok ya da yok) null döner. */
export async function fetchRecord(id: string): Promise<RecordDetail | null> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('entries')
    .select(`${RECORD_COLUMNS}, entry_images(id, storage_path, position)`)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<RecordWithImagesRow | null, { merge: false }>();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  const { entry_images: imageRows, ...row } = data;
  return { ...toSummary(row), images: await signImages(imageRows ?? []) };
}
