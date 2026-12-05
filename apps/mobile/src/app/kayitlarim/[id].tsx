import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import KayitDetayEkrani from '../../kayitlar/KayitDetayEkrani';
import UstBaslik, { KAYIT_ZEMINI } from '../../kayitlar/UstBaslik';

// 21 · GNL-1.10-T3 · Kayıt detayı.
export default function KayitDetayRotasi() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return <Redirect href="/kayitlarim" />;
  }

  return (
    <SafeAreaView style={styles.ekran} edges={['top', 'left', 'right']}>
      <UstBaslik baslik="Kayıt" />
      <KayitDetayEkrani key={id} kayitId={id} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: KAYIT_ZEMINI,
  },
});
