// Profil resimleri özel `avatars` bucket'ındadır (divizyon-veri 20261215100000); yalnızca imzalı URL ile alınır.
// Resim ek bilgidir: imza alınamazsa ekranlar baş harfleri gösterir, hata kaydedilir.

import { supabase } from '../lib/supabase';

export const AVATAR_BUCKET = 'avatars';

/** İmzalı URL'nin geçerlilik süresi (saniye). */
const SIGNED_URL_SECONDS = 60 * 60;

/** Verilen Storage yollarını tek istekle imzalar; boş ya da imzalanamayan yol haritada olmaz. */
export async function fetchAvatarUrls(paths: readonly (string | null | undefined)[]): Promise<Map<string, string>> {
  const unique = [...new Set(paths.filter((path): path is string => typeof path === 'string' && path !== ''))];
  const urls = new Map<string, string>();
  if (unique.length === 0) return urls;
  try {
    const { data, error } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrls(unique, SIGNED_URL_SECONDS);
    if (error) throw error;
    // createSignedUrls istek sırasını korur.
    data.forEach((item, index) => {
      if (!item.error && item.signedUrl) urls.set(unique[index], item.signedUrl);
    });
  } catch (error) {
    console.error('Profil resimleri imzalanamadı', error);
  }
  return urls;
}
