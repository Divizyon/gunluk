/** Kayıt kartlarında ve panel satırlarında gösterilen önizlemenin karakter sınırı (GNL-1.10 AC3, GNL-3.1 AC3). */
export const PREVIEW_CHAR_LIMIT = 140;

/**
 * Metnin ilk `limit` karakterini döndürür; kesildiyse sonuna "…" ekler.
 * Karakterler `Array.from` ile sayılır, böylece emoji gibi iki parçalı karakterler ortadan bölünmez.
 */
export function textPreview(text: string, limit: number = PREVIEW_CHAR_LIMIT): string {
  const chars = Array.from(text.trim());
  if (chars.length <= limit) {
    return chars.join('');
  }
  return `${chars.slice(0, limit).join('').trimEnd()}…`;
}
