type Row = { id: string; updatedAt: string };
type Page<T extends Row> = { requests: T[]; nextCursor: string | null };

// Liste (updated_at, id) azalan sıralı; a, b'den sonra (daha eski) mi?
function isOlder(a: Row, b: Row): boolean {
  const ta = Date.parse(a.updatedAt);
  const tb = Date.parse(b.updatedAt);
  return ta !== tb ? ta < tb : a.id < b.id;
}

/**
 * Anlık güncellemede yeniden okunan ilk sayfayı yüklenmiş listeyle birleştirir (GNL-2.6-T4).
 * Değişen talep updated_at ile en üste çıkar, yani ilk sayfanın kapsadığı aralık tazedir; o aralıktan eski,
 * daha önce yüklenmiş sayfalar korunur. Böylece ikinci sayfayı yüklemiş kişinin listesi kısalmaz.
 * İlk sayfanın aralığındaki eski satırlar atılır: filtreden çıkan (ör. kapanan) talep listede kalmaz.
 */
export function mergeFirstPage<T extends Row>(loaded: Page<T>, fresh: Page<T>): Page<T> {
  const boundary = fresh.requests[fresh.requests.length - 1];
  // Taze sayfa listenin tamamıysa (sonraki sayfa yok) ya da boşsa eskisine bakılmaz.
  if (fresh.nextCursor === null || boundary === undefined) return fresh;

  const freshIds = new Set(fresh.requests.map((r) => r.id));
  const tail = loaded.requests.filter((r) => !freshIds.has(r.id) && isOlder(r, boundary));
  if (tail.length === 0) return fresh;
  // Kuyruk eski listeden geliyor; devamı eski listenin imleciyle okunur.
  return { requests: [...fresh.requests, ...tail], nextCursor: loaded.nextCursor };
}
