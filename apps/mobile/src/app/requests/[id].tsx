import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { ORNEK_TALEPLER } from '../../requests/my-requests';
import RequestDetail from '../../requests/RequestDetail';

// Talep detayı (GNL-2.6-T3).
// Şimdilik ÖRNEK veriden okur. Gerçekte talep veritabanından gelecek; görme yetkisi yoksa
// RLS onu hiç döndürmez (null) ve ekran "Talep açılamadı" der.
export default function RequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const talep = ORNEK_TALEPLER.find((t) => t.id === id) ?? null;

  function geriDon() {
    // Bağlantıyla doğrudan açıldıysa geri gidilecek ekran yoktur; listeye gidilir.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/requests');
    }
  }

  return (
    <SafeAreaView style={styles.ekran}>
      <RequestDetail talep={talep} onGeri={geriDon} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: RENK.zemin },
});
