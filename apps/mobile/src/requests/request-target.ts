// 05 · GNL-7.3-T2: Bildirimden (ve başka yönlendirmelerden) açılacak talep ekranı: hangi talep, hangi sekme.
// Bildirim payload'ının tek tanımı burasıdır: data: { requestId, tab }. Gönderen taraf GNL-7.3-T1'dedir
// (divizyon-veri); biçim değişirse yalnız parseRequestTarget değişir.
// Saf fonksiyonlar (node --test ile çalışır); React Native'e ya da router'a bağlı değildir.

export type RequestTab = 'detail' | 'chat';

export type RequestTarget = { requestId: string; tab: RequestTab };

/** Sekme dışarıdan gelir (route parametresi, bildirim); bilinmeyen değerde Detay açılır. */
export function parseRequestTab(value: unknown): RequestTab {
  return value === 'chat' ? 'chat' : 'detail';
}

/** Bildirimin data alanından hedefi okur. Talebe ait olmayan bildirimde (ör. 18:00 hatırlatması) null. */
export function parseRequestTarget(data: unknown): RequestTarget | null {
  if (typeof data !== 'object' || data === null) return null;
  const { requestId, tab } = data as { requestId?: unknown; tab?: unknown };
  if (typeof requestId !== 'string' || requestId === '') return null;
  return { requestId, tab: parseRequestTab(tab) };
}

/**
 * Talep detayının adresi. scrollKey verilirse Sohbet, mesajlar yüklenince bir kez en alta kayar; her yönlendirme
 * kendine özgü bir değer verir (ör. bildirimin kimliği), aynı değer ikinci kez kaydırmaz.
 */
export function requestTargetHref(target: RequestTarget, scrollKey?: string) {
  return {
    pathname: '/requests/[id]' as const,
    params: { id: target.requestId, tab: target.tab, ...(scrollKey === undefined ? {} : { scrollKey }) },
  };
}

/** Bildirimin götüreceği Sohbet zaten ekranda mı? Öyleyse bildirim gösterilmez; mesaj listeye kendiliğinden gelir. */
export function isShowingChat(target: RequestTarget | null, open: RequestTarget | null): boolean {
  return target?.tab === 'chat' && open?.tab === 'chat' && target.requestId === open.requestId;
}
