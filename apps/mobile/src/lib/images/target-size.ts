// Saf boyut hesabı: React Native'e bağımlı değil, ileride tek başına test edilebilir.

/** Yükleme öncesi görselin uzun kenarının üst sınırı (px). */
export const MAX_LONG_EDGE_PX = 1600;

export type Size = {
  width: number;
  height: number;
};

/**
 * Uzun kenar sınırı aşıyorsa uzun kenar sınıra eşitlenir, en-boy oranı korunur.
 * Uzun kenar sınırı aşmıyorsa boyut aynı kalır (görsel büyütülmez).
 */
export function computeTargetSize(width: number, height: number): Size {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new RangeError('Boyutlar sonlu ve sıfırdan büyük olmalı.');
  }

  const longEdge = Math.max(width, height);
  if (longEdge <= MAX_LONG_EDGE_PX) {
    return { width, height };
  }

  const scale = MAX_LONG_EDGE_PX / longEdge;
  // Uzun kenar tam sınıra eşitlenir; kısa kenar yuvarlanır, en az 1 px kalır.
  if (width >= height) {
    return {
      width: MAX_LONG_EDGE_PX,
      height: Math.max(1, Math.round(height * scale)),
    };
  }
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: MAX_LONG_EDGE_PX,
  };
}
