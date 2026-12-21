// QR ile etkinlik katılımı (revizyon 28). Kaynak: divizyon-veri gunluk.check_in(p_token, p_latitude, p_longitude).
// Fonksiyon kodu, okutma penceresini, squad üyeliğini ve uzaklığı veritabanında denetler; aynı etkinlikte ikinci okutma
// yeni kayıt açmaz (event_attendance'ın anahtarı etkinlik + kişi). Kullanıcıya iç ayrıntı (SQL, mesaj) gösterilmez.

import { supabase } from '../lib/supabase';

export type CheckInResult =
  | 'ok'
  | 'already'
  | 'too-far'
  | 'closed'
  | 'invalid'
  | 'not-member'
  | 'location-denied'
  | 'location-unavailable'
  | 'failed';

type AttendanceRow = { event_id: number; checked_in_at: string | null };

/**
 * QR'ın içinden katılım anahtarını çıkarır. QR'ın biçimi panel tarafında (task 27) belirlenecek; şimdilik
 * düz anahtar ya da `token` parametresi taşıyan bir bağlantı (ör. gunluk://check-in?token=...) kabul edilir.
 */
export function tokenFromQr(raw: string): string | null {
  const text = raw.trim();
  if (text === '' || text.length > 512) return null;
  const match = /[?&]token=([^&#]+)/.exec(text);
  if (match) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return null;
    }
  }
  return /^[A-Za-z0-9_-]{8,128}$/.test(text) ? text : null;
}

type Position = { latitude: number; longitude: number };

/** Konum yalnız okutma anında bir kez alınır; saklanmaz. */
async function currentPosition(): Promise<Position | 'denied' | 'unavailable'> {
  try {
    // Konum modülü yeni geliştirme derlemesiyle gelir; eski derlemede yoksa uygulama çökmesin diye burada yüklenir.
    const Location = await import('expo-location');
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return 'denied';
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  } catch (error) {
    console.error('Konum alınamadı', error);
    return 'unavailable';
  }
}

function resultOfError(error: { code?: string; message?: string }): CheckInResult {
  const message = error.message ?? '';
  if (error.code === '22023') return 'invalid';
  if (error.code === '55000') return 'closed';
  if (error.code === '42501' && message.startsWith('outside the event location')) return 'too-far';
  if (error.code === '42501' && message.startsWith('not an active squad member')) return 'not-member';
  return 'failed';
}

export async function checkIn(token: string): Promise<CheckInResult> {
  const position = await currentPosition();
  if (position === 'denied') return 'location-denied';
  if (position === 'unavailable') return 'location-unavailable';

  const startedAt = Date.now();
  const { data, error } = await supabase
    .schema('gunluk')
    .rpc('check_in', { p_token: token, p_latitude: position.latitude, p_longitude: position.longitude });
  if (error) {
    const result = resultOfError(error);
    if (result === 'failed') console.error('Katılım kaydedilemedi', error);
    return result;
  }
  // Kayıt zaten varsa fonksiyon eski satırı döner: okutma saati bu istekten eskiyse ikinci okutmadır.
  // (Telefon saati kayabileceği için bir dakikalık pay bırakılır.)
  const row = data as AttendanceRow | null;
  const checkedAt = row?.checked_in_at ? Date.parse(row.checked_in_at) : NaN;
  return Number.isFinite(checkedAt) && checkedAt < startedAt - 60_000 ? 'already' : 'ok';
}
