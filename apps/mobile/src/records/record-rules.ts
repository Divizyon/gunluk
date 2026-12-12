// Kayıt metni ve türü kuralları (GNL-1.1: AC3 ve AC4, GNL-1.3-T2: AC2).
// Asıl koruma veritabanındaki kısıtlardır (gunluk.entries: tür ve metin boş olamaz, metin en fazla 2.000 karakter);
// buradaki kontrol yalnızca kullanıcıya anında geri bildirim vermek içindir.
import type { RecordKind } from './record-types';

/** Kayıt metninin en fazla karakter sayısı. */
export const BODY_MAX_LENGTH = 2000;

/** Sayaç, sınırın son %10'una girince uyarı rengine döner (tasarım sistemi §5.2: "Sınıra yakın"). */
export const NEAR_LIMIT_RATIO = 0.9;

/** Binlik ayırıcı nokta: 2000 -> "2.000" (Intl'e bağlı olmadan her cihazda aynı görünür). */
export function formatCount(count: number): string {
  return String(count).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Karakter sayısı sınırın son %10'unda mı? */
export function isNearLimit(length: number): boolean {
  return length >= BODY_MAX_LENGTH * NEAR_LIMIT_RATIO;
}

/** Metinde boşluk, sekme ya da satır sonu dışında en az bir karakter var mı? */
export function hasContent(body: string): boolean {
  return /\S/.test(body);
}

/** "Kaydet" butonu yalnızca tür seçiliyse (GNL-1.3-T2 · AC2), metin doluysa ve sınırı aşmıyorsa aktiftir. Görsel isteğe bağlıdır. */
export function canSave(body: string, kind: RecordKind | null): boolean {
  return kind !== null && hasContent(body) && body.length <= BODY_MAX_LENGTH;
}

/** Kaydetme neden başarısız oldu? offline = ağa ulaşılamadı; rejected = sunucu isteği reddetti (izin, kısıt, oturum). */
export type SaveFailure = 'offline' | 'rejected';

/** Kaydetme sonucu: istisna fırlatılmaz, form sonucu görüp kendi durumunu günceller. */
export type SaveResult = { ok: true } | { ok: false; failure: SaveFailure };

/**
 * İstek sunucuya hiç ulaşamadıysa PostgREST `status: 0` ve boş hata kodu döner (ağ yok, zaman aşımı);
 * veritabanının ya da API'nin reddi her zaman bir kod taşır (42501, 23514, PGRST301 ...).
 */
export function classifySaveFailure(result: { status: number; error: { code?: string | null } }): SaveFailure {
  return result.status === 0 || !result.error.code ? 'offline' : 'rejected';
}
