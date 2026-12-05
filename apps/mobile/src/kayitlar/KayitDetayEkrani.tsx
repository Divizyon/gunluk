import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { KayitDetayi } from './kayit-tipleri';
import {
  GORUNURLUK_ACIKLAMALARI,
  GORUNURLUK_ADLARI,
  TUR_ADLARI,
  kayitTarihiBicimle,
  programGunuBicimle,
} from './kayit-bicimleri';
import { kaydiGetir } from './kayit-detay-sorgusu';

type Props = {
  kayitId: string;
};

type Durum =
  | { tur: 'yukleniyor' }
  | { tur: 'hazir'; kayit: KayitDetayi }
  | { tur: 'bulunamadi' }
  | { tur: 'hata' };

// 21 · GNL-1.10-T3 (AC4): karta dokununca tam metin, görseller ve görünürlük bilgisiyle detay açılır.
// Diğer story'ler bu ekrana ekleme yapar: tarih-saat/sprint/Program dışı (23), tür etiketi (24),
// görünürlük değiştirme (28), düzenle ve sil.
export default function KayitDetayEkrani({ kayitId }: Props) {
  const [durum, setDurum] = useState<Durum>({ tur: 'yukleniyor' });
  // "Tekrar dene" bu sayacı artırır; yükleme effect'i yeniden çalışır.
  const [deneme, setDeneme] = useState(0);

  useEffect(() => {
    let iptal = false;
    kaydiGetir(kayitId)
      .then((kayit) => {
        if (iptal) return;
        setDurum(kayit ? { tur: 'hazir', kayit } : { tur: 'bulunamadi' });
      })
      .catch((hata: unknown) => {
        if (iptal) return;
        console.error('Kayıt detayı yüklenemedi', hata);
        setDurum({ tur: 'hata' });
      });
    return () => {
      iptal = true;
    };
  }, [kayitId, deneme]);

  const tekrarDene = useCallback(() => {
    setDurum({ tur: 'yukleniyor' });
    setDeneme((onceki) => onceki + 1);
  }, []);

  if (durum.tur === 'yukleniyor') {
    return (
      <View style={styles.orta}>
        <ActivityIndicator />
      </View>
    );
  }

  if (durum.tur === 'bulunamadi') {
    return (
      <View style={styles.orta}>
        <Text style={styles.bilgiMetni}>Bu kayıt bulunamadı.</Text>
      </View>
    );
  }

  if (durum.tur === 'hata') {
    return (
      <View style={styles.orta}>
        <Text style={styles.bilgiMetni}>Kayıt yüklenemedi.</Text>
        <Pressable onPress={tekrarDene} accessibilityRole="button" style={styles.tekrarButon}>
          <Text style={styles.tekrarMetni}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  const { kayit } = durum;
  const programGunu = programGunuBicimle(kayit.programGunu);

  return (
    <ScrollView contentContainerStyle={styles.icerik}>
      <View style={styles.ustBilgi}>
        <Text style={styles.tarih}>{kayitTarihiBicimle(kayit.kayitTarihi)}</Text>
        {programGunu ? <Text style={styles.ikincil}>{programGunu}</Text> : null}
      </View>

      <View style={styles.etiketler}>
        <Text style={styles.etiket}>{TUR_ADLARI[kayit.tur]}</Text>
      </View>

      <Text style={styles.metin} selectable>
        {kayit.metin}
      </Text>

      {kayit.gorseller.length > 0 ? (
        <View style={styles.gorseller}>
          {kayit.gorseller.map((gorsel, i) => (
            <Image
              key={gorsel.id}
              source={gorsel.kaynak}
              style={styles.gorsel}
              resizeMode="cover"
              accessibilityLabel={`Görsel ${i + 1} / ${kayit.gorseller.length}`}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.gorunurlukKutusu}>
        <Text style={styles.kutuBaslik}>Görünürlük</Text>
        <Text style={styles.gorunurlukAdi}>{GORUNURLUK_ADLARI[kayit.gorunurluk]}</Text>
        <Text style={styles.ikincil}>{GORUNURLUK_ACIKLAMALARI[kayit.gorunurluk]}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  icerik: {
    padding: 16,
    gap: 16,
  },
  ustBilgi: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tarih: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1c1f24',
  },
  ikincil: {
    fontSize: 13,
    color: '#5b6270',
  },
  etiketler: {
    flexDirection: 'row',
    gap: 6,
  },
  etiket: {
    fontSize: 12,
    color: '#1c1f24',
    backgroundColor: '#eef0f3',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  metin: {
    fontSize: 16,
    lineHeight: 24,
    color: '#2b2f36',
  },
  gorseller: {
    gap: 12,
  },
  gorsel: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: '#eef0f3',
  },
  gorunurlukKutusu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d9dce1',
    padding: 16,
    gap: 4,
  },
  kutuBaslik: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5b6270',
    textTransform: 'uppercase',
  },
  gorunurlukAdi: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1c1f24',
  },
  orta: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  bilgiMetni: {
    fontSize: 15,
    color: '#2b2f36',
  },
  tekrarButon: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1c1f24',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tekrarMetni: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1c1f24',
  },
});
