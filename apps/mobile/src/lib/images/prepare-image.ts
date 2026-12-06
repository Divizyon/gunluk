import {
  ImageManipulator,
  SaveFormat,
  type ImageRef,
} from 'expo-image-manipulator';

import { computeTargetSize } from './target-size';

export type PreparedImage = {
  uri: string;
  width: number;
  height: number;
  mimeType: 'image/jpeg';
};

/** Görsel hazırlanamadığında fırlatılır; `cause` özgün hatayı taşır. */
export class ImagePreparationError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ImagePreparationError';
  }
}

/**
 * Yerel dosya URI'sindeki görseli yükleme öncesi hazırlar:
 * uzun kenar 1.600 px'i aşıyorsa oran korunarak küçültür (küçük görsel büyütülmez)
 * ve çıktıyı her zaman JPEG olarak (kalite 0,8) yeni bir dosyaya kaydeder.
 */
export async function prepareImage(sourceUri: string): Promise<PreparedImage> {
  // Native bellekte tutulan ref'ler; finally'de her biri bir kez serbest bırakılır.
  let original: ImageRef | null = null;
  let resized: ImageRef | null = null;
  try {
    // Dönüşümsüz render: yalnızca özgün genişlik/yükseklik için.
    const initial = await ImageManipulator.manipulate(sourceUri).renderAsync();
    original = initial;
    const target = computeTargetSize(initial.width, initial.height);

    if (target.width !== initial.width || target.height !== initial.height) {
      resized = await ImageManipulator.manipulate(sourceUri)
        .resize({ width: target.width, height: target.height })
        .renderAsync();
      // Tam çözünürlüklü bitmap artık gerekli değil.
      initial.release();
      original = null;
    }

    const output: ImageRef = resized ?? initial;
    // Konum (GPS) dahil EXIF verisi burada düşer: yeniden JPEG kaydı EXIF'i yeni dosyaya taşımaz.
    const saved = await output.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
    return {
      uri: saved.uri,
      width: saved.width,
      height: saved.height,
      mimeType: 'image/jpeg',
    };
  } catch (error) {
    throw new ImagePreparationError('Görsel hazırlanamadı.', { cause: error });
  } finally {
    original?.release();
    resized?.release();
  }
}
