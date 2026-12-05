/** Kayıt kartlarında ve panel satırlarında gösterilen önizlemenin karakter sınırı (GNL-1.10 AC3, GNL-3.1 AC3). */
export const ONIZLEME_KARAKTER_SINIRI = 140;

/**
 * Metnin ilk `sinir` karakterini döndürür; kesildiyse sonuna "…" ekler.
 * Karakterler `Array.from` ile sayılır, böylece emoji gibi iki parçalı karakterler ortadan bölünmez.
 */
export function metinOnizleme(metin: string, sinir: number = ONIZLEME_KARAKTER_SINIRI): string {
  const karakterler = Array.from(metin.trim());
  if (karakterler.length <= sinir) {
    return karakterler.join('');
  }
  return `${karakterler.slice(0, sinir).join('').trimEnd()}…`;
}
