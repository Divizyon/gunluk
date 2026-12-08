import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IkincilButon } from '../../giris/GirisBilesenleri';
import { RENK } from '../../giris/tema';
import type { RequestDetails } from '../../requests/my-requests';
import { cancelRequest } from '../../requests/request-cancel';
import { fetchRequestDetail } from '../../requests/request-detail-query';
import RequestDetail from '../../requests/RequestDetail';
import { useRequestChanges } from '../../requests/use-request-changes';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  // request null: talep yok ya da görme yetkisi yok (RLS döndürmez); ekran "Talep açılamadı" der.
  | { status: 'ready'; request: RequestDetails | null };

// Talep detayı (GNL-2.6-T3) ve "İptal et" (GNL-2.4-T3). Veri request-detail-query.ts ile veritabanından gelir.
export default function RequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [cancelling, setCancelling] = useState(false);

  // Her artışta talep yeniden istenir ("Tekrar dene").
  const [attempt, setAttempt] = useState(0);

  // Anlık güncelleme (GNL-2.6-T4): talep başka cihazda ya da panelde değişince yeniden okunur.
  // Ekran son hâliyle kalır; yükleniyor göstergesi çıkmaz.
  useRequestChanges(id ? `id=eq.${id}` : null, () => setAttempt((n) => n + 1));

  useEffect(() => {
    // Ekran kapandıysa ya da yeni istek başladıysa eski cevap yok sayılır.
    let stale = false;
    fetchRequestDetail(id).then(
      (request) => {
        if (stale) return;
        setLoadState({ status: 'ready', request });
        // İptal sonrası yeniden okuma bitti: düğme ancak şimdi serbest kalır (iki kez basılamaz).
        setCancelling(false);
      },
      (error: unknown) => {
        // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
        console.error('Talep detayı okunamadı', error);
        if (stale) return;
        setLoadState({ status: 'error' });
        setCancelling(false);
      },
    );
    return () => {
      stale = true;
    };
  }, [id, attempt]);

  function retry() {
    setLoadState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }

  async function cancel() {
    setCancelling(true);
    try {
      await cancelRequest(id);
    } catch (error: unknown) {
      // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
      // En olası neden: ekran açıkken talebe yanıt geldi. Yeniden okununca düğme kalkar.
      console.error('Talep iptal edilemedi', error);
      Alert.alert(
        'Talep iptal edilemedi',
        'Talebe yanıt gelmiş ya da bağlantı kopmuş olabilir. Talep yeniden yüklendi.',
      );
    }
    // Başarıda da hatada da talep yeniden okunur: durum ("İptal edildi") tablodan gelir.
    // Düğme yeniden okuma bitene kadar pasif kalır (yukarıdaki efekt serbest bırakır).
    setAttempt((n) => n + 1);
  }

  function goBack() {
    // Bağlantıyla doğrudan açıldıysa geri gidilecek ekran yoktur; listeye gidilir.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/requests');
    }
  }

  if (loadState.status === 'loading') {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]}>
        <ActivityIndicator color={RENK.metin} />
      </SafeAreaView>
    );
  }

  if (loadState.status === 'error') {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]}>
        <View style={styles.error}>
          <Text style={styles.errorTitle}>Talep yüklenemedi</Text>
          <Text style={styles.errorText}>Bağlantını kontrol edip tekrar dene.</Text>
          <IkincilButon baslik="Tekrar dene" onPress={retry} />
          <IkincilButon baslik="Taleplerime dön" onPress={goBack} />
        </View>
      </SafeAreaView>
    );
  }

  const request = loadState.request;

  return (
    <SafeAreaView style={styles.screen}>
      <RequestDetail
        request={request}
        onBack={goBack}
        // Düğmeyi veritabanının cevabı açar (can_edit_request); kural ekranda kopyalanmaz.
        onCancel={request?.canEdit ? () => void cancel() : undefined}
        cancelling={cancelling}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
  centered: { justifyContent: 'center', padding: 24 },
  error: { gap: 12 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: RENK.metin, textAlign: 'center' },
  errorText: { fontSize: 14, color: RENK.ikincil, textAlign: 'center' },
});
