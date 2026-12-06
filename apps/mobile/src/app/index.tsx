import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UYGULAMA_ADI } from '@gunluk/shared';

import CikisOnayi from '../giris/CikisOnayi';
import { IkincilButon } from '../giris/GirisBilesenleri';
import { RENK } from '../giris/tema';
import { useOturum } from '../oturum/OturumSaglayici';

// GEÇİCİ ANA EKRAN: girişin çalıştığını göstermek için. Asıl ana ekran ve "Kayıt oluştur"
// butonu 10 · GNL-1.1-T2'de (Şamil) gelir; çıkış Profil ekranına taşınınca bu dosya değişir.
export default function AnaEkran() {
  const { kullanici, cikisYap } = useOturum();
  const [cikisAcik, setCikisAcik] = useState(false);

  return (
    <SafeAreaView style={styles.ekran}>
      <View style={styles.icerik}>
        <Text style={styles.baslik} accessibilityRole="header">
          {UYGULAMA_ADI}
        </Text>
        <Text style={styles.metin}>Giriş yaptın: {kullanici?.email}</Text>
      </View>
      {/* GEÇİCİ: talep ekranlarına giriş. Asıl yer Talepler sekmesi; gezinme kurulunca kalkar. */}
      <IkincilButon baslik="Yeni talep" onPress={() => router.push('/requests/new')} />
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
