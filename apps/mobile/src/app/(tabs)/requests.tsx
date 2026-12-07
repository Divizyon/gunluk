import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IkincilButon } from '../../giris/GirisBilesenleri';
import { RENK } from '../../giris/tema';
import { AUDIENCE_OPTIONS } from '../../requests/audience';
import RequestForm, { type NewRequest } from '../../requests/RequestForm';
import { PROJECT_PROPOSAL_FIELDS } from '../../requests/project-proposal';
import { SAMPLE_REQUEST_TYPES, type RequestType } from '../../requests/request-types';
import { fetchRequestTypes } from '../../requests/request-types-query';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; types: RequestType[] };

// Talepler sekmesi: talep formu (GNL-2.1-T4). Tür ve alt tür listesi tablodan okunur.
// Kaydetme işlemi (GNL-2.1-T6, 20) gelene kadar "Gönder" yalnızca gönderilecek veriyi gösterir.
export default function RequestsTab() {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });

  // Her artışta liste yeniden istenir ("Tekrar dene").
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ekran kapandıysa ya da yeni istek başladıysa eski cevap yok sayılır.
    let stale = false;
    fetchRequestTypes().then(
      (types) => {
        if (!stale) setLoadState({ status: 'ready', types });
      },
      (error: unknown) => {
        // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
        console.error('Talep türleri okunamadı', error);
        if (!stale) setLoadState({ status: 'error' });
      },
    );
    return () => {
      stale = true;
    };
  }, [attempt]);

  function retry() {
    setLoadState({ status: 'loading' });
    setAttempt((n) => n + 1);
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
          <Text style={styles.errorTitle}>Talep türleri yüklenemedi</Text>
          <Text style={styles.errorText}>Bağlantını kontrol edip tekrar dene.</Text>
          <IkincilButon baslik="Tekrar dene" onPress={retry} />
          {/* GEÇİCİ: gunluk şeması dev'de API'ye açılana kadar formu denemek için; şema açılınca kalkar. */}
          <Pressable
            style={styles.sample}
            onPress={() => setLoadState({ status: 'ready', types: SAMPLE_REQUEST_TYPES })}
          >
            <Text style={styles.sampleText}>Deneme: örnek türlerle aç</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const types = loadState.types;

  function submitRequest(request: NewRequest) {
    const type = types.find((t) => t.id === request.typeId);
    const subtype = type?.subtypes.find((s) => s.id === request.subtypeId);
    const audience = AUDIENCE_OPTIONS.find((o) => o.value === request.audience);

    // Alt tür isteğe bağlı; seçilmediyse özette satırı hiç gösterilmez.
    const summary = [
      `Tür: ${type?.name ?? '-'}`,
      ...(subtype ? [`Alt tür: ${subtype.name}`] : []),
      `Başlık: ${request.title}`,
      `Açıklama: ${request.description}`,
      `Kim görebilir: ${audience?.label ?? '-'}`,
      // Proje önerisi değilse bu satırlar hiç yok: alanlar gönderilmez.
      ...(request.projectProposal
        ? PROJECT_PROPOSAL_FIELDS.map((field) => `${field.title}: ${request.projectProposal?.[field.key]}`)
        : []),
    ].join('\n');

    Alert.alert('Gönderilecek talep (deneme)', summary);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <RequestForm types={types} onSubmit={submitRequest} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
  centered: { justifyContent: 'center', padding: 24 },
  error: { gap: 12 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: RENK.metin, textAlign: 'center' },
  errorText: { fontSize: 14, color: RENK.ikincil, textAlign: 'center' },
  sample: {
    minHeight: 44,
    justifyContent: 'center',
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#fff3e0',
  },
  sampleText: { fontSize: 13, color: '#e65100', textAlign: 'center' },
});
