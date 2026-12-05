import { StatusBar } from 'expo-status-bar';
import { Alert, StyleSheet, View } from 'react-native';

import TalepFormu, { type YeniTalep } from './src/components/TalepFormu';
import { KIM_GOREBILIR_SECENEKLERI } from './src/constants/kim-gorebilir';
import { TALEP_TURLERI } from './src/constants/talep';

// Geçici: sekme/gezinme altyapısı kurulana kadar açılışta talep formu gösterilir.
// Kaydetme işlemi (GNL-2.1-T2) gelene kadar "Gönder" yalnızca gönderilecek veriyi gösterir.
export default function App() {
  function talepGonder(talep: YeniTalep) {
    const tur = TALEP_TURLERI.find((t) => t.id === talep.turId);
    const altTur = tur?.altTurler.find((a) => a.id === talep.altTurId);
    const gorunurluk = KIM_GOREBILIR_SECENEKLERI.find((s) => s.deger === talep.kimGorebilir);

    const ozet = [
      `Tür: ${tur?.ad ?? '-'}`,
      `Alt tür: ${altTur?.ad ?? '-'}`,
      `Başlık: ${talep.baslik}`,
      `Açıklama: ${talep.aciklama}`,
      `Kim görebilir: ${gorunurluk?.ad ?? '-'}`,
    ].join('\n');

    Alert.alert('Gönderilecek talep (deneme)', ozet);
  }

  return (
    <View style={styles.container}>
      <TalepFormu onGonder={talepGonder} />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 48 },
});
