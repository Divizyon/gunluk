// Saf boyut hesabı: React Native'e bağımlı değil, ileride tek başına test edilebilir.

/** Yükleme öncesi görselin uzun kenarının üst sınırı (px). */
export const UZUN_KENAR_UST_SINIR_PX = 1600;

export type Boyut = {
  genislik: number;
  yukseklik: number;
};

/**
 * Uzun kenar sınırı aşıyorsa uzun kenar sınıra eşitlenir, en-boy oranı korunur.
 * Uzun kenar sınırı aşmıyorsa boyut aynı kalır (görsel büyütülmez).
 */
export function hedefBoyutHesapla(genislik: number, yukseklik: number): Boyut {
  if (
    !Number.isFinite(genislik) ||
    !Number.isFinite(yukseklik) ||
    genislik <= 0 ||
    yukseklik <= 0
  ) {
    throw new RangeError('Boyutlar sonlu ve sıfırdan büyük olmalı.');
  }

  const uzunKenar = Math.max(genislik, yukseklik);
  if (uzunKenar <= UZUN_KENAR_UST_SINIR_PX) {
    return { genislik, yukseklik };
  }

  const oran = UZUN_KENAR_UST_SINIR_PX / uzunKenar;
  // Uzun kenar tam sınıra eşitlenir; kısa kenar yuvarlanır, en az 1 px kalır.
  if (genislik >= yukseklik) {
    return {
      genislik: UZUN_KENAR_UST_SINIR_PX,
      yukseklik: Math.max(1, Math.round(yukseklik * oran)),
    };
  }
  return {
    genislik: Math.max(1, Math.round(genislik * oran)),
    yukseklik: UZUN_KENAR_UST_SINIR_PX,
  };
}
