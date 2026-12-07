// Talep formunda seçilen ekin ortak biçimi (GNL-2.2-T2). Kamera, galeri ve dosya seçici aynı şekle çevrilir.

export type AttachmentSource = 'camera' | 'gallery' | 'files';

export type PickedAttachment = {
  // Listede ve kaldırmada kullanılan, yalnız bu oturuma ait kimlik.
  id: string;
  source: AttachmentSource;
  // Yerel dosya adresi; yükleme gönderim sırasında yapılır (GNL-2.1-T6).
  uri: string;
  name: string;
  // Seçici bilmiyorsa null. Biçim ve boyut denetimi GNL-2.2-T3'te.
  mimeType: string | null;
  size: number | null;
};

let counter = 0;

/** Seçilen her ek için oturum içinde tekil kimlik üretir. */
export function nextAttachmentId(): string {
  counter += 1;
  return `attachment-${Date.now()}-${counter}`;
}
