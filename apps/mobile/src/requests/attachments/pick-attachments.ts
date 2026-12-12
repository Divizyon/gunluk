import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import type { CapturedPhoto } from '../../camera/CameraCapture';
import { nextAttachmentId, type PickedAttachment } from './attachment-types';

// Bu dosya yalnız seçer; biçim, boyut ve sayı sınırı denetimi ile görsel küçültme GNL-2.2-T3'te.
// Sınır listesi tek yerden (GNL-2.2-T1, gunluk.settings) okunacağı için burada ayrı bir liste tutulmaz.

/** Yol ya da adresin son parçasını dosya adı olarak verir. */
function fileNameFromUri(uri: string, fallback: string): string {
  const last = uri.split('/').pop();
  return last && last.length > 0 ? decodeURIComponent(last) : fallback;
}

/** Kameradan çekilip önizlemede onaylanan fotoğrafı ek biçimine çevirir. */
export function attachmentFromCameraPhoto(photo: CapturedPhoto): PickedAttachment {
  return {
    id: nextAttachmentId(),
    source: 'camera',
    uri: photo.uri,
    name: fileNameFromUri(photo.uri, `photo-${Date.now()}.jpg`),
    // expo-camera varsayılan olarak JPEG üretir.
    mimeType: 'image/jpeg',
    size: null,
  };
}

/** Galeriden bir ya da birkaç görsel seçtirir. Vazgeçilirse boş liste döner. */
export async function pickFromGallery(): Promise<PickedAttachment[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    // Konum bilgisi (EXIF) ek verisi olarak istenmez; dosyadan silme işi GNL-2.2-T3'te.
    exif: false,
  });
  if (result.canceled) return [];
  return result.assets.map((asset) => ({
    id: nextAttachmentId(),
    source: 'gallery' as const,
    uri: asset.uri,
    name: asset.fileName ?? fileNameFromUri(asset.uri, `image-${Date.now()}`),
    mimeType: asset.mimeType ?? null,
    size: asset.fileSize ?? null,
  }));
}

/** Telefondaki dosyalardan bir ya da birkaç dosya seçtirir. Vazgeçilirse boş liste döner. */
export async function pickFromFiles(): Promise<PickedAttachment[]> {
  const result = await DocumentPicker.getDocumentAsync({
    multiple: true,
    // Dosya, uygulamanın önbelleğine kopyalanır; yükleme sırasında doğrudan okunabilir.
    copyToCacheDirectory: true,
  });
  if (result.canceled) return [];
  return result.assets.map((asset) => ({
    id: nextAttachmentId(),
    source: 'files' as const,
    uri: asset.uri,
    name: asset.name,
    mimeType: asset.mimeType ?? null,
    size: asset.size ?? null,
  }));
}
