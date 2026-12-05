import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import KayitlarimEkrani from '../../kayitlar/KayitlarimEkrani';
import UstBaslik, { KAYIT_ZEMINI } from '../../kayitlar/UstBaslik';

// 20 · GNL-1.10-T2 · Kayıtlarım. "Kayıt oluştur" 10 · GNL-1.1-T2 ekranı gelince bağlanır.
export default function KayitlarimRotasi() {
  return (
    <SafeAreaView style={styles.ekran} edges={['top', 'left', 'right']}>
      <UstBaslik baslik="Kayıtlarım" />
      <KayitlarimEkrani
        onKayitSec={(kayit) =>
          router.push({ pathname: '/kayitlarim/[id]', params: { id: kayit.id } })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: KAYIT_ZEMINI,
  },
});
