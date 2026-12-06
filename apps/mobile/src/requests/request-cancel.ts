// 23 · GNL-2.4-T3 · "İptal et" seçeneği.
// Ekran yalnızca iptalEdilebilir() ile düğmeyi gösterip gizler. Asıl kuralı veritabanı uygular
// (gunluk.transition_request → _apply_transition, GNL-2.4-T1 / GNL-3.7-T2): ekranı atlayan istek de reddedilir.
//
// Kural divizyon-veri'deki request_transitions verisiyle aynı:
//   open → cancelled ve claimed → cancelled, yalnız sahip ('owner') ve ilk yanıt gelmeden.
// İlk yanıt: sahipten başka birinin yazdığı ilk mesaj. Talebi üstlenmek yanıt sayılmaz.

import { supabase } from '../lib/supabase';
import type { TalepDetayi, TalepDurumKodu } from './my-requests';

const IPTAL_EDILEBILIR_DURUMLAR: readonly TalepDurumKodu[] = ['open', 'claimed'];

/** "İptal et" düğmesi görünsün mü? Yalnız talep sahibine ve ilk yanıt gelene kadar. */
export function iptalEdilebilir(talep: TalepDetayi, kullaniciId: string | null): boolean {
  return (
    kullaniciId !== null &&
    talep.sahipId === kullaniciId &&
    !talep.ilkYanitGeldi &&
    IPTAL_EDILEBILIR_DURUMLAR.includes(talep.durum)
  );
}

/**
 * Talebi iptal eder. Hata olursa fırlatır; ekran kullanıcıya iç ayrıntı içermeyen bir mesaj gösterir.
 * Henüz ekrana bağlı değil: `gunluk` şeması API'ye açılınca ve test hesabı gelince bağlanacak.
 */
export async function cancelRequest(requestId: string): Promise<void> {
  const { error } = await supabase
    .schema('gunluk')
    .rpc('transition_request', { p_request_id: requestId, p_to: 'cancelled' });
  if (error) {
    throw error;
  }
}
