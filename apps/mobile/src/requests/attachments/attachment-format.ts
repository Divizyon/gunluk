// Ek gösteriminde kullanılan saf yardımcılar; React Native'e bağımlı değil.

/** Görsel ekler önizlenir ve tam ekran açılır; diğerleri telefonun görüntüleyicisine verilir. */
export function isImageMimeType(mimeType: string): boolean {
  return mimeType.toLowerCase().startsWith('image/');
}

/** Bayt sayısını "850 KB" ya da "2,4 MB" biçiminde yazar. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  const megabytes = bytes / (1024 * 1024);
  return `${megabytes.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB`;
}
