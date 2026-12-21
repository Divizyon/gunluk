// 23 · GNL-2.4-T3 · "İptal et" seçeneği.
// Düğmenin görünüp görünmeyeceğini veritabanı söyler: talep detayındaki canEdit
// (gunluk.can_edit_request, divizyon-veri #112). Kural burada kopyalanmaz.
// İptali de veritabanı uygular (gunluk.transition_request → _apply_transition, aynı "ilk yanıt" tanımı):
// ekranı atlayan istek de reddedilir.

import { supabase } from '../lib/supabase';
import { cancelMockRequest } from './mock-request-details';
import { isMockRequestId } from './mock-requests';

/**
 * Talebi iptal eder. Hata olursa fırlatır; ekran kullanıcıya iç ayrıntı içermeyen bir mesaj gösterir.
 * Ekran açıkken talebe yanıt gelmişse veritabanı reddeder; ekran talebi yeniden okur ve düğme kalkar.
 */
export async function cancelRequest(requestId: string): Promise<void> {
  // Örnek talep (yerel tasarım, 20 Aralık): veritabanına gitmez.
  if (isMockRequestId(requestId)) return cancelMockRequest(requestId);
  const { error } = await supabase
    .schema('gunluk')
    .rpc('transition_request', { p_request_id: requestId, p_to: 'cancelled' });
  if (error) {
    throw error;
  }
}
