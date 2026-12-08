// Seçilen dosyaları forma eklemeden önce işler ve denetler (GNL-2.2-T3).
// Görseller önce hazırlanır (küçültme, JPG'ye çevirme, konum verisini silme: GNL-1.7-T1), sonra sınıra
// bakılır; çünkü kullanıcının seçtiği HEIC dosyası JPG'ye döndükten sonra izinli biçimdedir ve boyutu
// değişir. Hazırlama ve boyut ölçme dışarıdan verilir; böylece bu dosya React Native'e bağımlı olmaz.

import type { PickedAttachment } from './attachment-types';
import {
  checkAttachmentCount,
  checkAttachmentFile,
  type AttachmentLimits,
} from './attachment-limits';

export type PreparedFile = { uri: string; mimeType: 'image/jpeg' };

export type ProcessDeps = {
  /** Görseli küçültüp JPG olarak yeni dosyaya yazar; yazamazsa fırlatır. */
  prepareImage: (uri: string) => Promise<PreparedFile>;
  /** Dosyanın bayt boyutunu verir; okuyamazsa fırlatır. */
  measureSize: (uri: string) => Promise<number>;
};

export type RejectedAttachment = { name: string; message: string };

export type ProcessResult = {
  accepted: PickedAttachment[];
  rejected: RejectedAttachment[];
};

// Hazırlanıp JPG'ye çevrilebilen görsel biçimleri. GIF gibi diğerleri çevrilmez, olduğu gibi
// denetlenir ve izinli değilse reddedilir.
const PREPARABLE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

function isPreparableImage(item: PickedAttachment): boolean {
  const mimeType = item.mimeType?.toLowerCase() ?? null;
  if (mimeType !== null) return PREPARABLE_IMAGE_TYPES.includes(mimeType);
  // Galeri yalnız görsel seçtirir; seçici türü bildirmediyse görsel sayılır.
  return item.source === 'camera' || item.source === 'gallery';
}

/** "IMG_001.HEIC" -> "IMG_001.jpg" */
export function toJpegName(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  return `${base}.jpg`;
}

/**
 * `existingCount` ek zaten varken yeni seçilenleri sırayla işler. Sayı sınırı dolunca kalanlar
 * reddedilir; biçimi ya da boyutu uymayanlar tek tek reddedilir, diğerleri eklenir.
 */
export async function processPicked(
  picked: readonly PickedAttachment[],
  existingCount: number,
  limits: AttachmentLimits,
  deps: ProcessDeps,
): Promise<ProcessResult> {
  const accepted: PickedAttachment[] = [];
  const rejected: RejectedAttachment[] = [];

  for (const item of picked) {
    const count = checkAttachmentCount(existingCount + accepted.length, limits);
    if (!count.ok) {
      rejected.push({ name: item.name, message: count.message });
      continue;
    }

    let candidate = item;
    try {
      if (isPreparableImage(item)) {
        const prepared = await deps.prepareImage(item.uri);
        candidate = {
          ...item,
          uri: prepared.uri,
          name: toJpegName(item.name),
          mimeType: prepared.mimeType,
          size: await deps.measureSize(prepared.uri),
        };
      } else if (item.size === null) {
        candidate = { ...item, size: await deps.measureSize(item.uri) };
      }
    } catch (error) {
      // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
      console.error('Ek hazırlanamadı', error);
      rejected.push({ name: item.name, message: 'Dosya hazırlanamadı. Tekrar dene.' });
      continue;
    }

    const file = checkAttachmentFile(
      { mimeType: candidate.mimeType, sizeBytes: candidate.size },
      limits,
    );
    if (!file.ok) {
      rejected.push({ name: item.name, message: file.message });
      continue;
    }
    accepted.push(candidate);
  }

  return { accepted, rejected };
}
