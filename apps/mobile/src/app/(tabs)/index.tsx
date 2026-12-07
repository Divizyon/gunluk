import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UYGULAMA_ADI } from '@gunluk/shared';

import CikisOnayi from '../../giris/CikisOnayi';
import { AnaButon, IkincilButon } from '../../giris/GirisBilesenleri';
import { RENK } from '../../giris/tema';
import { useOturum } from '../../oturum/OturumSaglayici';

// Kayıtlar sekmesi (alt sekme çubuğu: (tabs)/_layout.tsx).
// GEÇİCİ ANA EKRAN: girişin çalıştığını göstermek için. "Kayıt oluştur" butonu 10 · GNL-1.1-T2'de
// eklendi (AC2); asıl ana ekran ve Profil ekranı gelince bu dosya değişir.
// "Kayıtlarım" butonu Kayıtlar sekmesinden Kayıtlarım listesini açar; asıl ana ekran gelince yeri değişebilir.
export default function AnaEkran() {
  const { kullanici, cikisYap } = useOturum();
  const [cikisAcik, setCikisAcik] = useState(false);

  return (
    // Alttaki boşluğu sekme çubuğu bırakır; burada yalnız üst ve yanlar.
    <SafeAreaView style={styles.ekran} edges={['top', 'left', 'right']}>
      <View style={styles.icerik}>
        <Text style={styles.baslik} accessibilityRole="header">
          {UYGULAMA_ADI}
        </Text>
        <Text style={styles.metin}>Giriş yaptın: {kullanici?.email}</Text>
      </View>
      <View style={styles.createRecordButton}>
        <AnaButon baslik="Kayıt oluştur" onPress={() => router.push('/create-record')} />
      </View>
      <IkincilButon baslik="Kayıtlarım" onPress={() => router.push('/my-records')} />
      <IkincilButon baslik="Çıkış yap" tehlikeli onPress={() => setCikisAcik(true)} />
      <CikisOnayi
        gorunur={cikisAcik}
        onVazgec={() => setCikisAcik(false)}
        onOnayla={() => {
          setCikisAcik(false);
          void cikisYap();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: RENK.zemin,
    padding: 24,
  },
  icerik: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  createRecordButton: {
    marginBottom: 8,
  },
  baslik: {
    fontSize: 26,
    fontWeight: '700',
    color: RENK.metin,
  },
  metin: {
    fontSize: 15,
    color: RENK.ikincil,
  },
});
