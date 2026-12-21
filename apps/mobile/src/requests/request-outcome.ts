// 28 · GNL-2.9-T2 · "Çözüldü, kapat" ve "Yeniden aç".
//
// Kural veritabanında (divizyon-veri, GNL-2.9-T1): durum geçişleri gunluk.request_transitions tablosunda,
// hepsi tek durum işleminden geçer (gunluk.transition_request → _apply_transition):
//   - Yalnız talep sahibi çağırabilir.
//   - Yanıtlandı → Kapandı ("Çözüldü, kapat").
//   - Yanıtlandı ya da Kapandı → Üstlenildi ("Yeniden aç"): gerekçe zorunlu; Kapandı talepte kapanıştan
//     sonra 30 gün. Talep aynı grupta kalır (atama değişmez).
//   - İptal edildi talep hiçbir yere geçemez.
// Ekran düğmeleri yalnız doğru zamanda göstermek için aynı koşullara bakar (outcomeActions). Asıl koruma
// veritabanında: ekranı atlayan istek de reddedilir.

import { supabase } from '../lib/supabase';
import { closeMockRequest, reopenMockRequest } from './mock-request-details';
import { isMockRequestId } from './mock-requests';

/** Kapanan talebin yeniden açılabildiği süre (gün). Veritabanındaki _apply_transition ile aynı. */
export const REOPEN_WINDOW_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export type OutcomeInput = {
  // gunluk.request_statuses kodu
  status: string;
  // Oturumdaki kişi talebin sahibi mi?
  isOwner: boolean;
  // ISO 8601; yalnız Kapandı talepte dolu
  closedAt: string | null;
};

export type OutcomeActions = {
  canClose: boolean;
  canReopen: boolean;
};

/**
 * Detayda hangi seçeneklerin görüneceği:
 * - Yanıtlandı: "Çözüldü, kapat" ve "Yeniden aç" (AC1).
 * - Kapandı: kapanıştan sonra 30 gün yalnız "Yeniden aç", sonra hiçbiri (AC5).
 * - Diğer durumlar (Açık, Üstlenildi, İptal edildi) ve sahibi olmayan kişi: hiçbiri.
 */
export function outcomeActions(
  { status, isOwner, closedAt }: OutcomeInput,
  now: Date = new Date(),
): OutcomeActions {
  const none = { canClose: false, canReopen: false };
  if (!isOwner) {
    return none;
  }
  if (status === 'answered') {
    return { canClose: true, canReopen: true };
  }
  if (status === 'closed') {
    const closedTime = closedAt === null ? Number.NaN : Date.parse(closedAt);
    // Kapanış zamanı okunamazsa düğme gizlenir (güvenli taraf); kararı yine veritabanı verir.
    if (Number.isNaN(closedTime)) {
      return none;
    }
    // Sunucuyla aynı sınır: closed_at < now() - 30 gün ise reddedilir, yani tam 30. günde hâlâ açılabilir.
    return { canClose: false, canReopen: now.getTime() - closedTime <= REOPEN_WINDOW_DAYS * DAY_MS };
  }
  return none;
}

/** Gerekçe boş ya da yalnız boşluksa gönderilemez (AC3). Veritabanı da aynı kontrolü yapar. */
export function isValidReason(reason: string): boolean {
  return reason.trim().length > 0;
}

/** "Çözüldü, kapat": talep Kapandı olur. Hata olursa fırlatır. */
export async function closeRequest(requestId: string): Promise<void> {
  // Örnek talep (yerel tasarım, 20 Aralık): veritabanına gitmez.
  if (isMockRequestId(requestId)) return closeMockRequest(requestId);
  const { error } = await supabase
    .schema('gunluk')
    .rpc('transition_request', { p_request_id: requestId, p_to: 'closed' });
  if (error) {
    throw error;
  }
}

/** "Yeniden aç": talep Üstlenildi olur, gerekçe olayla birlikte kaydedilir. Hata olursa fırlatır. */
export async function reopenRequest(requestId: string, reason: string): Promise<void> {
  // Örnek talep (yerel tasarım, 20 Aralık): veritabanına gitmez.
  if (isMockRequestId(requestId)) return reopenMockRequest(requestId);
  const { error } = await supabase.schema('gunluk').rpc('transition_request', {
    p_request_id: requestId,
    p_to: 'claimed',
    p_reason: reason.trim(),
  });
  if (error) {
    throw error;
  }
}
