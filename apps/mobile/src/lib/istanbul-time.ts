// Veritabanı zamanları (timestamptz, UTC) Türkiye saatiyle gösterilir. Türkiye 2016'dan beri yaz saati
// uygulamıyor: İstanbul her zaman UTC+3. Cihazın saat dilimine ve Intl desteğine bağlı kalmamak için elle hesaplanır.

const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;

function istanbulIso(timestamp: string): string {
  const ms = Date.parse(timestamp);
  if (Number.isNaN(ms)) {
    throw new Error('Zaman okunamadı.');
  }
  return new Date(ms + ISTANBUL_OFFSET_MS).toISOString();
}

/** "2026-12-05T22:30:00+00:00" -> "2026-12-06" (İstanbul günü). */
export function istanbulDateOf(timestamp: string): string {
  return istanbulIso(timestamp).slice(0, 10);
}

/** "2026-12-06T11:05:00+00:00" -> "14:05" (İstanbul saati). */
export function istanbulTimeOf(timestamp: string): string {
  return istanbulIso(timestamp).slice(11, 16);
}

/** İstanbul'da bir ayın ilk gününün başlangıcı, UTC ISO olarak. month: 1-12. Aylık sorgu aralığı için. */
export function istanbulMonthStartUtc(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1) - ISTANBUL_OFFSET_MS).toISOString();
}
