import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { SAMPLE_REQUESTS, SAMPLE_USER_ID } from '../../requests/my-requests';
import { canCancel } from '../../requests/request-cancel';
import RequestDetail from '../../requests/RequestDetail';

// Talep detayı (GNL-2.6-T3) ve "İptal et" (GNL-2.4-T3).
// Şimdilik ÖRNEK veriden okur. Gerçekte talep veritabanından gelecek; görme yetkisi yoksa
// RLS onu hiç döndürmez (null) ve ekran "Talep açılamadı" der.
export default function RequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [request, setRequest] = useState(() => SAMPLE_REQUESTS.find((r) => r.id === id) ?? null);

  // ÖRNEK: gerçek veride kullanıcı useOturum().kullanici?.id ile oturumdan gelir.
  const userId = SAMPLE_USER_ID;

  function goBack() {
    // Bağlantıyla doğrudan açıldıysa geri gidilecek ekran yoktur; listeye gidilir.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/requests');
    }
  }

  function cancel() {
    // ÖRNEK: yalnızca bu ekrandaki kopya değişir, liste değişmez. Gerçekte cancelRequest()
    // (request-cancel.ts) çağrılacak, hata olursa kullanıcıya iç ayrıntı içermeyen mesaj gösterilecek.
    setRequest((r) =>
      r === null ? r : { ...r, status: 'cancelled', updatedAt: new Date().toISOString() },
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <RequestDetail
        request={request}
        onBack={goBack}
        onCancel={request !== null && canCancel(request, userId) ? cancel : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
});
