// 21 · GNL-1.10-T3 · Kayıt detayı: kaydı id ile getirir.
// Okuma izni RLS'tedir ("entries: okur"); görünmeyen kayıt null döner.
//
// Görseller: gunluk.entry_images tablosu henüz birleşmedi (divizyon-veri #39). Gelince burada
// entry_images(id, storage_path, position) birlikte seçilir ve dosyalar 'entry-images' bucket'ından
// yalnızca imzalı URL ile (createSignedUrls) alınır (AGENTS.md). O zamana kadar liste boş döner;
// detay ekranı görsel yoksa görsel alanını göstermez.

import { supabase } from '../lib/supabase';
import type { KayitDetayi } from './kayit-tipleri';
import { KAYIT_SUTUNLARI, ozeteCevir, type KayitSatiri } from './kayitlarim-sorgusu';

/** Kaydı id ile getirir; bulunamazsa (erişim yok ya da yok) null döner. */
export async function kaydiGetir(id: string): Promise<KayitDetayi | null> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('entries')
    .select(KAYIT_SUTUNLARI)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<KayitSatiri | null, { merge: false }>();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return { ...ozeteCevir(data), gorseller: [] };
}
