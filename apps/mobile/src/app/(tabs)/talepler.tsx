import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IkincilButon } from '../../giris/GirisBilesenleri';
import { RENK } from '../../giris/tema';
import { KIM_GOREBILIR_SECENEKLERI } from '../../requests/audience';
import RequestForm, { type YeniTalep } from '../../requests/RequestForm';
import { ORNEK_TALEP_TURLERI, type TalepTuru } from '../../requests/request-types';
import { fetchRequestTypes } from '../../requests/request-types-query';

type Durum =
  | { tur: 'yukleniyor' }
  | { tur: 'hata' }
  | { tur: 'hazir'; turler: TalepTuru[] };

// Talepler sekmesi: talep formu (GNL-2.1-T4). Tür ve alt tür listesi tablodan okunur.
// Kaydetme işlemi (GNL-2.1-T6, 20) gelene kadar "Gönder" yalnızca gönderilecek veriyi gösterir.
export default function TaleplerSekmesi() {
  const [durum, setDurum] = useState<Durum>({ tur: 'yukleniyor' });

  // Her artışta liste yeniden istenir ("Tekrar dene").
  const [istekNo, setIstekNo] = useState(0);

  useEffect(() => {
    // Ekran kapandıysa ya da yeni istek başladıysa eski cevap yok sayılır.
    let gecersiz = false;
    fetchRequestTypes().then(
      (turler) => {
        if (!gecersiz) setDurum({ tur: 'hazir', turler });
      },
      (hata: unknown) => {
        // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
        console.error('Talep türleri okunamadı', hata);
        if (!gecersiz) setDurum({ tur: 'hata' });
      },
    );
    return () => {
      gecersiz = true;
    };
  }, [istekNo]);

  function tekrarDene() {
    setDurum({ tur: 'yukleniyor' });
    setIstekNo((n) => n + 1);
  }

  if (durum.tur === 'yukleniyor') {
    return (
      <SafeAreaView style={[styles.ekran, styles.orta]}>
        <ActivityIndicator color={RENK.metin} />
      </SafeAreaView>
    );
  }

  if (durum.tur === 'hata') {
    return (
      <SafeAreaView style={[styles.ekran, styles.orta]}>
        <View style={styles.hata}>
          <Text style={styles.hataBaslik}>Talep türleri yüklenemedi</Text>
          <Text style={styles.hataMetin}>Bağlantını kontrol edip tekrar dene.</Text>
          <IkincilButon baslik="Tekrar dene" onPress={tekrarDene} />
          {/* GEÇİCİ: gunluk şeması dev'de API'ye açılana kadar formu denemek için; şema açılınca kalkar. */}
          <Pressable
            style={styles.deneme}
            onPress={() => setDurum({ tur: 'hazir', turler: ORNEK_TALEP_TURLERI })}
          >
            <Text style={styles.denemeYazi}>Deneme: örnek türlerle aç</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const turler = durum.turler;

  function talepGonder(talep: YeniTalep) {
    const tur = turler.find((t) => t.id === talep.turId);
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
    <SafeAreaView style={styles.ekran} edges={['top', 'left', 'right']}>
      <RequestForm turler={turler} onGonder={talepGonder} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: RENK.zemin },
  orta: { justifyContent: 'center', padding: 24 },
  hata: { gap: 12 },
  hataBaslik: { fontSize: 18, fontWeight: '700', color: RENK.metin, textAlign: 'center' },
  hataMetin: { fontSize: 14, color: RENK.ikincil, textAlign: 'center' },
  deneme: { padding: 8, borderRadius: 6, backgroundColor: '#fff3e0' },
  denemeYazi: { fontSize: 13, color: '#e65100', textAlign: 'center' },
});
