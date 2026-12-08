// 24 · GNL-2.5-T2 · Talep detayı açıkken atama ve üstlenme değişikliklerini dinler.
//
// VERİTABANI BAĞIMLILIĞI (divizyon-veri, bu repoda yapılmaz):
// - gunluk.requests ve gunluk.request_claims, supabase_realtime publication'ına eklenmeli. Eklenene kadar
//   abonelik açılır ama hiç olay gelmez; ekran yine çalışır, yalnız kendiliğinden güncellenmez.
// - request_claims'te DELETE olayının request_id filtresiyle gelmesi için REPLICA IDENTITY FULL gerekir.
// Realtime olayları RLS'ten geçer: kişi yalnız görebildiği talebin değişikliğini alır.

import { REALTIME_SUBSCRIBE_STATES } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';

/**
 * Talebin satırı ya da üstlenenleri değişince `onChange` çağrılır. Olay içeriği kullanılmaz; çağıran
 * veriyi yeniden okur (adlar ve grup adı olayda gelmez). Dönen fonksiyon aboneliği kapatır.
 */
export function subscribeToRequestAssignment(requestId: string, onChange: () => void): () => void {
  const channel = supabase
    .channel(`request-assignment:${requestId}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'gunluk', table: 'requests', filter: `id=eq.${requestId}` },
      onChange,
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'gunluk', table: 'request_claims', filter: `request_id=eq.${requestId}` },
      onChange,
    )
    .subscribe((status, error) => {
      // Abonelik kurulamazsa ekran bozulmaz, yalnız kendiliğinden güncellenmez. Durum kaydedilir.
      if (
        status === REALTIME_SUBSCRIBE_STATES.CHANNEL_ERROR ||
        status === REALTIME_SUBSCRIBE_STATES.TIMED_OUT
      ) {
        console.error('Talep değişiklikleri dinlenemiyor', { requestId, status, error });
      }
    });

  return () => {
    supabase.removeChannel(channel).catch((error: unknown) => {
      console.error('Talep değişiklikleri aboneliği kapatılamadı', { requestId, error });
    });
  };
}
