import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { ORNEK_KULLANICI_ID, ORNEK_TALEPLER } from '../../requests/my-requests';
import { iptalEdilebilir } from '../../requests/request-cancel';
import RequestDetail from '../../requests/RequestDetail';

// Talep detayı (GNL-2.6-T3) ve "İptal et" (GNL-2.4-T3).
// Şimdilik ÖRNEK veriden okur. Gerçekte talep veritabanından gelecek; görme yetkisi yoksa
// RLS onu hiç döndürmez (null) ve ekran "Talep açılamadı" der.
export default function RequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [talep, setTalep] = useState(() => ORNEK_TALEPLER.find((t) => t.id === id) ?? null);

  // ÖRNEK: gerçek veride kullanıcı useOturum().kullanici?.id ile oturumdan gelir.
  const kullaniciId = ORNEK_KULLANICI_ID;

  function geriDon() {
    // Bağlantıyla doğrudan açıldıysa geri gidilecek ekran yoktur; listeye gidilir.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/requests');
    }
  }

  function iptalEt() {
    // ÖRNEK: yalnızca bu ekrandaki kopya değişir, liste değişmez. Gerçekte cancelRequest()
    // (request-cancel.ts) çağrılacak, hata olursa kullanıcıya iç ayrıntı içermeyen mesaj gösterilecek.
    setTalep((t) =>
      t === null ? t : { ...t, durum: 'cancelled', sonGuncelleme: new Date().toISOString() },
    );
  }

  return (
    <SafeAreaView style={styles.ekran}>
      <RequestDetail
        talep={talep}
        onGeri={geriDon}
        onIptal={talep !== null && iptalEdilebilir(talep, kullaniciId) ? iptalEt : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: RENK.zemin },
});
