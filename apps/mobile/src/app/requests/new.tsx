import { Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { KIM_GOREBILIR_SECENEKLERI } from '../../requests/audience';
import RequestForm, { type YeniTalep } from '../../requests/RequestForm';
import { TALEP_TURLERI } from '../../requests/request-types';

// Yeni talep ekranı (GNL-2.1).
// Kaydetme işlemi (GNL-2.1-T6, 20) gelene kadar "Gönder" yalnızca gönderilecek veriyi gösterir.
export default function NewRequestScreen() {
  function talepGonder(talep: YeniTalep) {
    const tur = TALEP_TURLERI.find((t) => t.id === talep.turId);
    const altTur = tur?.altTurler.find((a) => a.id === talep.altTurId);
    const gorunurluk = KIM_GOREBILIR_SECENEKLERI.find((s) => s.deger === talep.kimGorebilir);

    // Alt tür isteğe bağlı; seçilmediyse özette satırı hiç gösterilmez.
    const ozet = [
      `Tür: ${tur?.ad ?? '-'}`,
      ...(altTur ? [`Alt tür: ${altTur.ad}`] : []),
      `Başlık: ${talep.baslik}`,
      `Açıklama: ${talep.aciklama}`,
      `Kim görebilir: ${gorunurluk?.ad ?? '-'}`,
    ].join('\n');

    Alert.alert('Gönderilecek talep (deneme)', ozet);
  }

  return (
    <SafeAreaView style={styles.ekran}>
      <RequestForm onGonder={talepGonder} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: RENK.zemin },
});
