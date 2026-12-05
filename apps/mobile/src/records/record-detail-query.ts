// 21 · GNL-1.10-T3 · Kayıt detayı: kaydı id ile getirir.
// Okuma izni RLS'tedir ("entries: okur"); görünmeyen kayıt null döner.
//
// Görseller: gunluk.entry_images birleşti (divizyon-veri 20261209200500) ama istemciye henüz okuma
// izni ve politikası yok; tablo seçilirse sorgu "permission denied" ile düşer. Okuma kuralı
// (GNL-1.8-T2, gunluk.can_read_entry) ve entry-images storage politikaları gelince burada
// entry_images(id, storage_path, position) position sırasıyla seçilir, dosyalar yalnızca imzalı URL
// ile (createSignedUrls) alınır (AGENTS.md). O zamana kadar liste boş döner; detay ekranı görsel
// yoksa görsel alanını göstermez.

import { supabase } from '../lib/supabase';
import type { RecordDetail } from './record-types';
import { RECORD_COLUMNS, toSummary, type RecordRow } from './my-records-query';

/** Kaydı id ile getirir; bulunamazsa (erişim yok ya da yok) null döner. */
export async function fetchRecord(id: string): Promise<RecordDetail | null> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('entries')
    .select(RECORD_COLUMNS)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<RecordRow | null, { merge: false }>();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return { ...toSummary(data), images: [] };
}
