// Kayıt tarihi (GNL-1.2-T3, PO revizesi 6 Aralık): formda tarih seçilmez; kayıt her zaman bugünün
// (Europe/Istanbul) tarihini alır. Asıl koruma veritabanındadır: entry_date varsayılanı İstanbul'daki bugündür
// ve bugünden farklı tarih reddedilir. Mobil entry_date göndermez; buradaki kod yalnızca "bugün" etiketini gösterir.
// Tarihler "YYYY-MM-DD" metni olarak taşınır.

const TIME_ZONE = 'Europe/Istanbul';
// Türkiye yaz saati uygulamıyor (2016'dan beri sabit UTC+3); Intl çalışmazsa yedek olarak kullanılır.
const UTC_OFFSET_HOURS = 3;

export const MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Telefonun saat diliminden bağımsız olarak, İstanbul'daki bugünün tarihi. Veritabanı da aynı günü kullanır. */
export function todayInIstanbul(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const pick = (type: string) => parts.find((part) => part.type === type)?.value;
    const year = pick('year');
    const month = pick('month');
    const day = pick('day');
    if (year && month && day) return `${year}-${month}-${day}`;
  } catch {
    // Intl bu cihazda yoksa aşağıdaki sabit farka düşülür.
  }
  const shifted = new Date(now.getTime() + UTC_OFFSET_HOURS * 3600 * 1000);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

/** İstanbul'da bir sonraki günün başlamasına kalan milisaniye (gece yarısı etiketi yenilemek için). */
export function msUntilNextIstanbulDay(now: Date = new Date()): number {
  const [year, month, day] = todayInIstanbul(now).split('-').map(Number);
  const nextMidnightUtc = Date.UTC(year, month - 1, day + 1) - UTC_OFFSET_HOURS * 3600 * 1000;
  return nextMidnightUtc - now.getTime();
}

export const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/** "2026-12-06" -> "Pazar, 6 Aralık" (Akış başlığındaki tarih satırı). */
export function formatLongDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${day} ${MONTHS[month - 1]}`;
}

/** "2026-12-06" -> "Bugün · 6 Aralık" (tasarım sistemi §8: tarih `3 Aralık`, ayırıcı orta nokta). */
export function formatToday(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `Bugün · ${day} ${MONTHS[month - 1]}`;
}
