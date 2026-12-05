// 21 · GNL-1.10-T3 · Kayıt detayı: kaydı id ile, görselleriyle birlikte getirir.
// Okuma izni RLS'tedir ("entries: okur"); görünmeyen ya da silinmiş kayıt null döner.
// Görseller özel bucket'tan yalnızca imzalı URL ile gelir (AGENTS.md).

import { supabase } from '../lib/supabase';
import type { KayitDetayi, KayitGorseli } from './kayit-tipleri';
import { ozeteCevir, type KayitSatiri } from './kayitlarim-sorgusu';

const GORSEL_KOVASI = 'entry-images';
/** İmzalı URL'nin geçerlilik süresi. Detay ekranı bundan uzun açık kalırsa yeniden açmak yeter. */
const IMZA_SURESI_SANIYE = 60 * 60;

type DetaySatiri = KayitSatiri & {
  entry_images: { id: string; storage_path: string; position: number }[];
};

const SUTUNLAR =
  'id, entry_date, created_at, kind, visibility, body, entry_images(id, storage_path, position)';

async function gorselleriImzala(satir: DetaySatiri): Promise<KayitGorseli[]> {
  const sirali = [...satir.entry_images].sort((a, b) => a.position - b.position);
  if (sirali.length === 0) {
    return [];
  }
  const { data, error } = await supabase.storage
    .from(GORSEL_KOVASI)
    .createSignedUrls(
      sirali.map((gorsel) => gorsel.storage_path),
      IMZA_SURESI_SANIYE,
    );
  if (error) {
    throw error;
  }
  return sirali.map((gorsel, i) => {
    const imzali = data[i];
    if (!imzali || imzali.error || !imzali.signedUrl) {
      throw new Error('Kayıt görseli için imzalı adres alınamadı.');
    }
    return { id: gorsel.id, kaynak: { uri: imzali.signedUrl } };
  });
}

/** Kaydı id ile getirir; bulunamazsa (silinmiş ya da erişim yok) null döner. */
export async function kaydiGetir(id: string): Promise<KayitDetayi | null> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('entries')
    .select(SUTUNLAR)
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle()
    .overrideTypes<DetaySatiri | null, { merge: false }>();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return { ...ozeteCevir(data), gorseller: await gorselleriImzala(data) };
}
