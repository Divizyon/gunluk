import {
  ImageManipulator,
  SaveFormat,
  type ImageRef,
} from 'expo-image-manipulator';

import { hedefBoyutHesapla } from './hedef-boyut';

export type HazirlanmisGorsel = {
  uri: string;
  width: number;
  height: number;
  mimeType: 'image/jpeg';
};

/** Görsel hazırlanamadığında fırlatılır; `cause` özgün hatayı taşır. */
export class GorselHazirlamaHatasi extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'GorselHazirlamaHatasi';
  }
}

/**
 * Yerel dosya URI'sindeki görseli yükleme öncesi hazırlar:
 * uzun kenar 1.600 px'i aşıyorsa oran korunarak küçültür (küçük görsel büyütülmez)
 * ve çıktıyı her zaman JPEG olarak yeni bir dosyaya kaydeder.
 *
 * JPEG kalitesi (`compress`) belirtilmedi: kütüphane varsayılanı kullanılır.
 */
export async function gorselHazirla(kaynakUri: string): Promise<HazirlanmisGorsel> {
  // Native bellekte tutulan ref'ler; finally'de her biri bir kez serbest bırakılır.
  let orijinal: ImageRef | null = null;
  let kucultulmus: ImageRef | null = null;
  try {
    // Dönüşümsüz render: yalnızca özgün genişlik/yükseklik için.
    const ilk = await ImageManipulator.manipulate(kaynakUri).renderAsync();
    orijinal = ilk;
    const hedef = hedefBoyutHesapla(ilk.width, ilk.height);

    if (hedef.genislik !== ilk.width || hedef.yukseklik !== ilk.height) {
      kucultulmus = await ImageManipulator.manipulate(kaynakUri)
        .resize({ width: hedef.genislik, height: hedef.yukseklik })
        .renderAsync();
      // Tam çözünürlüklü bitmap artık gerekli değil.
      ilk.release();
      orijinal = null;
    }

    const cikti: ImageRef = kucultulmus ?? ilk;
    const sonuc = await cikti.saveAsync({ format: SaveFormat.JPEG });
    return {
      uri: sonuc.uri,
      width: sonuc.width,
      height: sonuc.height,
      mimeType: 'image/jpeg',
    };
  } catch (hata) {
    throw new GorselHazirlamaHatasi('Görsel hazırlanamadı.', { cause: hata });
  } finally {
    orijinal?.release();
    kucultulmus?.release();
  }
}
