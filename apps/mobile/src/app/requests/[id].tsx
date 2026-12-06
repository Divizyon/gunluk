import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { SAMPLE_REQUESTS } from '../../requests/my-requests';
import RequestDetail from '../../requests/RequestDetail';

// Talep detayı (GNL-2.6-T3).
// Şimdilik ÖRNEK veriden okur. Gerçekte talep veritabanından gelecek; görme yetkisi yoksa
// RLS onu hiç döndürmez (null) ve ekran "Talep açılamadı" der.
export default function RequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = SAMPLE_REQUESTS.find((r) => r.id === id) ?? null;

  function goBack() {
    // Bağlantıyla doğrudan açıldıysa geri gidilecek ekran yoktur; listeye gidilir.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/requests');
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <RequestDetail request={request} onBack={goBack} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
});
