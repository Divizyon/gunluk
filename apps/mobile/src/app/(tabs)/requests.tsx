import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IkincilButon } from '../../giris/GirisBilesenleri';
import { RENK } from '../../giris/tema';
import type { RequestSummary } from '../../requests/my-requests';
import { fetchMyRequests } from '../../requests/my-requests-query';
import MyRequestsList from '../../requests/MyRequestsList';
import { useRequestChanges } from '../../requests/use-request-changes';
import { useOturum } from '../../oturum/OturumSaglayici';

type ListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; requests: RequestSummary[]; nextCursor: string | null };

// Talepler sekmesi: Taleplerim listesi (GNL-2.6-T2), veri 09 · Taleplerim sorgusundan (GNL-2.6-T1).
// "Talep oluştur" formu ayrı ekranda açar (requests/new.tsx, GNL-2.1-T4); detay requests/[id].tsx.
export default function RequestsTab() {
  const [state, setState] = useState<ListState>({ status: 'loading' });

  // Her artışta ilk sayfa yeniden istenir ("Tekrar dene" ve aşağı çekip yenileme).
  const [attempt, setAttempt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);

  // Ekrana her dönüldüğünde de ilk sayfa yeniden okunur: detayda iptal edilen talep listede
  // "İptal edildi" görünür. Bu sırada eski liste ekranda kalır.
  const focused = useIsFocused();

  // Anlık güncelleme (GNL-2.6-T4): ekran odaktayken kişinin talepleri değişince ilk sayfa yeniden okunur.
  // Liste ekranda kalır; yenileme göstergesi dönmez.
  const userId = useOturum().kullanici?.id ?? null;
  useRequestChanges(focused && userId ? `user_id=eq.${userId}` : null, () =>
    setAttempt((n) => n + 1),
  );

  useEffect(() => {
    if (!focused) return;
    // Ekrandan çıkıldıysa ya da yeni istek başladıysa eski cevap yok sayılır.
    let stale = false;
    fetchMyRequests().then(
      (page) => {
        if (stale) return;
        setState({ status: 'ready', requests: page.requests, nextCursor: page.nextCursor });
        setMoreFailed(false);
        setRefreshing(false);
      },
      (error: unknown) => {
        // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
        console.error('Taleplerim okunamadı', error);
        if (stale) return;
        setState({ status: 'error' });
        setRefreshing(false);
      },
    );
    return () => {
      stale = true;
    };
  }, [focused, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }

  // Liste ekranda kalır, üstte yenileme göstergesi döner.
  function refresh() {
    setRefreshing(true);
    setAttempt((n) => n + 1);
  }

  // retry: "Tekrar dene" düğmesi önceki hatayı yok sayıp yeniden dener.
  async function loadMore(retryAfterError = false) {
    if (state.status !== 'ready' || state.nextCursor === null || loadingMore || refreshing) return;
    if (moreFailed && !retryAfterError) return;
    const cursor = state.nextCursor;
    setMoreFailed(false);
    setLoadingMore(true);
    try {
      const page = await fetchMyRequests({ cursor });
      // Bu arada liste yenilendiyse (imleç değiştiyse) eski sayfa eklenmez.
      setState((prev) =>
        prev.status === 'ready' && prev.nextCursor === cursor
          ? {
              status: 'ready',
              requests: [...prev.requests, ...page.requests],
              nextCursor: page.nextCursor,
            }
          : prev,
      );
    } catch (error: unknown) {
      console.error('Taleplerim sonraki sayfa okunamadı', error);
      setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  }

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]} edges={['top', 'left', 'right']}>
        <ActivityIndicator color={RENK.metin} />
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]} edges={['top', 'left', 'right']}>
        <View style={styles.error}>
          <Text style={styles.errorTitle}>Talepler yüklenemedi</Text>
          <Text style={styles.errorText}>Bağlantını kontrol edip tekrar dene.</Text>
          <IkincilButon baslik="Tekrar dene" onPress={retry} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    // Alttaki boşluğu sekme çubuğu bırakır; burada yalnız üst ve yanlar.
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <MyRequestsList
        requests={state.requests}
        onCreateRequest={() => router.push('/requests/new')}
        onSelectRequest={(request) =>
          router.push({ pathname: '/requests/[id]', params: { id: request.id } })
        }
        refreshing={refreshing}
        onRefresh={refresh}
        onEndReached={() => void loadMore()}
        footer={
          loadingMore ? (
            <ActivityIndicator color={RENK.metin} style={styles.footer} />
          ) : moreFailed ? (
            <View style={styles.footer}>
              <Text style={styles.errorText}>Devamı yüklenemedi.</Text>
              <IkincilButon baslik="Tekrar dene" onPress={() => void loadMore(true)} />
            </View>
          ) : null
        }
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
  footer: { paddingVertical: 16, gap: 8 },
});
