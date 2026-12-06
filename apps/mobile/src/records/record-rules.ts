// Kayıt metni kuralları (GNL-1.1: AC3 ve AC4).
// Asıl koruma veritabanındaki kısıtlardır (gunluk.entries: boş olamaz, en fazla 2.000 karakter);
// buradaki kontrol yalnızca kullanıcıya anında geri bildirim vermek içindir.

/** Kayıt metninin en fazla karakter sayısı. */
export const BODY_MAX_LENGTH = 2000;

/** Metinde boşluk, sekme ya da satır sonu dışında en az bir karakter var mı? */
export function hasContent(body: string): boolean {
  return /\S/.test(body);
}

/** "Kaydet" butonu yalnızca metin doluysa ve sınırı aşmıyorsa aktiftir. */
export function canSave(body: string): boolean {
  return hasContent(body) && body.length <= BODY_MAX_LENGTH;
}
