// 23 · GNL-2.4-T3 · "İptal et" seçeneği.
// Ekran yalnızca canCancel() ile düğmeyi gösterip gizler. Asıl kuralı veritabanı uygular
// (gunluk.transition_request → _apply_transition, GNL-2.4-T1 / GNL-3.7-T2): ekranı atlayan istek de reddedilir.
//
// Kural divizyon-veri'deki request_transitions verisiyle aynı:
//   open → cancelled ve claimed → cancelled, yalnız sahip ('owner') ve ilk yanıt gelmeden.
// İlk yanıt: sahipten başka birinin yazdığı ilk mesaj. Talebi üstlenmek yanıt sayılmaz.

import { supabase } from '../lib/supabase';
import type { RequestDetails } from './my-requests';

/** gunluk.request_statuses kodları: Açık ve Üstlenildi. */
const CANCELLABLE_STATUSES: readonly string[] = ['open', 'claimed'];

/** "İptal et" düğmesi görünsün mü? Yalnız talep sahibine ve ilk yanıt gelene kadar. */
export function canCancel(request: RequestDetails, userId: string | null): boolean {
  return (
    userId !== null &&
    request.ownerId === userId &&
    !request.hasFirstReply &&
    CANCELLABLE_STATUSES.includes(request.status)
  );
}

/**
 * Talebi iptal eder. Hata olursa fırlatır; ekran kullanıcıya iç ayrıntı içermeyen bir mesaj gösterir.
 * Ekran açıkken talebe yanıt gelmişse veritabanı reddeder; ekran talebi yeniden okur ve düğme kalkar.
 */
export async function cancelRequest(requestId: string): Promise<void> {
  const { error } = await supabase
    .schema('gunluk')
    .rpc('transition_request', { p_request_id: requestId, p_to: 'cancelled' });
  if (error) {
    throw error;
  }
}
