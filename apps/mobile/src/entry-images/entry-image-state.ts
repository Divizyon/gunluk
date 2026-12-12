// Formdaki görsellerin durumu (GNL-1.5-T4). Saf fonksiyonlar: React Native'e bağımlı değil, tek başına test edilebilir.
//
// Görsel forma eklenince yüklenir: önce `prepareImage` ile küçültülüp JPG'ye çevrilir (konum verisi düşer),
// sonra entry-images bucket'ına <user_id>/<entry_id>/<sıra>.jpg yoluna yüklenir. Kaydı kaydetme ve
// görselleri kayda bağlama 25'in (GNL-1.7-T2) işidir.

// removing / removeFailed: yüklenmiş görsel "Kaldır" ile Storage'dan siliniyor ya da silinemedi (GNL-1.6-T1).
// Silinemeyen görsel listede kalır ve "Tekrar dene" ile yeniden silinir; dosya silinmeden listeden çıkmaz.
export type EntryImageStatus =
  | 'preparing'
  | 'uploading'
  | 'uploaded'
  | 'failed'
  | 'removing'
  | 'removeFailed';

export type EntryImage = {
  /** Formdaki görselin kalıcı anahtarı; dosya adındaki sıra numarasıdır (1, 2, 3...). Tekrar kullanılmaz. */
  key: number;
  /** Kameradan gelen ham dosya. Hazırlama başarısız olursa yeniden denemede kullanılır. */
  sourceUri: string;
  /** `prepareImage` çıktısı (JPG). Hazırlanmadan önce null. Önizleme bu dosyayı gösterir. */
  preparedUri: string | null;
  status: EntryImageStatus;
  /** Yükleme ilerlemesi, 0–1 arası. */
  progress: number;
  /** Storage'daki yol. Yalnızca `uploaded` iken anlamlıdır; kayda bağlarken (25) kullanılır. */
  storagePath: string;
};

/** Storage yolu: <user_id>/<entry_id>/<sıra>.jpg (divizyon-veri: docs/gunluk/entry-image-upload.md). */
export function entryImagePath(userId: string, entryId: string, key: number): string {
  return `${userId}/${entryId}/${key}.jpg`;
}

/** Gönderilen bayttan 0–1 arası ilerleme. Toplam bilinmiyorsa 0. */
export function uploadProgress(bytesSent: number, totalBytes: number): number {
  if (!Number.isFinite(bytesSent) || !Number.isFinite(totalBytes) || totalBytes <= 0) return 0;
  return Math.min(1, Math.max(0, bytesSent / totalBytes));
}

/** 0.423 -> "%42" (Türkçede yüzde işareti başa gelir). */
export function formatProgress(progress: number): string {
  return `%${Math.floor(uploadProgress(progress, 1) * 100)}`;
}

/** Hazırlama, yükleme ya da kaldırma süren görsel var mı? Varken "Kaydet" bekler. */
export function hasPendingUploads(images: readonly EntryImage[]): boolean {
  return images.some(
    (image) =>
      image.status === 'preparing' || image.status === 'uploading' || image.status === 'removing',
  );
}

/**
 * Kayda bağlanabilecek (yüklenmiş) görsellerin yolları, eklenme sırasıyla. Kaldırılmakta olan ya da
 * kaldırılamayan görsel kullanıcı kaldırmak istediği için kayda bağlanmaz.
 */
export function uploadedPaths(images: readonly EntryImage[]): string[] {
  return images.filter((image) => image.status === 'uploaded').map((image) => image.storagePath);
}

/** Bir görseli günceller; diğerleri olduğu gibi kalır. */
export function updateImage(
  images: readonly EntryImage[],
  key: number,
  patch: Partial<Omit<EntryImage, 'key'>>,
): EntryImage[] {
  return images.map((image) => (image.key === key ? { ...image, ...patch } : image));
}

/** Görseli listeden çıkarır. */
export function removeImage(images: readonly EntryImage[], key: number): EntryImage[] {
  return images.filter((image) => image.key !== key);
}

/**
 * Form kapanınca silinecek dosya yolları: yolu olan (yüklenmiş, yüklenirken iptal edilmiş, kaldırılamamış) ve kayda
 * bağlanmamış görseller. Yolu boş görselin (hazırlanıyor) dosyası yoktur.
 */
export function orphanPaths(images: readonly EntryImage[], linked: ReadonlySet<string>): string[] {
  return images
    .map((image) => image.storagePath)
    .filter((path) => path !== '' && !linked.has(path));
}
