// Günlük kartlarının görselleri (03 · GNL-4.1-T2 AC3): yalnız ekrandaki kayıtlar için, tek sorgu ve tek imza isteğiyle.
// Akış kartıyla aynı okuma kullanılır (feed/feed-images.ts). Görseller ek bilgidir: okunamazsa kartlar görselsiz çizilir.
import { useCallback } from 'react';

import { fetchFeedImages, type FeedImages } from '../feed/feed-images';
import { useAsyncData } from '../lib/use-async-data';

const EMPTY = new Map<string, FeedImages>();

/** Verilen kayıtların görsel özeti (sayı ve ilk görsellerin imzalı adresi). Görseli olmayan kayıt haritada yoktur. */
export function useRecordImages(recordIds: readonly string[]): Map<string, FeedImages> {
  // Dizi her çizimde yeni oluşur; sorgu yalnız kimlik listesi değişince yeniden çalışsın diye düz anahtara çevrilir.
  const key = recordIds.join(',');
  const load = useCallback(async () => ({ key, images: await fetchFeedImages(key ? key.split(',') : []) }), [key]);
  const { data } = useAsyncData(load);
  return data && data.key === key ? data.images : EMPTY;
}
