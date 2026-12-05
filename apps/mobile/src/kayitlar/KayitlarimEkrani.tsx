import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import KayitKarti from './KayitKarti';
import KayitlarimBosDurum from './KayitlarimBosDurum';
import type { KayitOzeti } from './kayit-tipleri';
import { kayitlarimiGetir } from './kayitlarim-sorgusu';

type Props = {
  onKayitSec?: (kayit: KayitOzeti) => void;
  onKayitOlustur?: () => void;
};

type Durum = 'yukleniyor' | 'hazir' | 'hata';

// 20 · GNL-1.10-T2: Kayıtlarım listesi. Aşağı kaydırınca sonraki 50 kayıt yüklenir (AC6).
export default function KayitlarimEkrani({ onKayitSec, onKayitOlustur }: Props) {
  const [kayitlar, setKayitlar] = useState<KayitOzeti[]>([]);
  const [sonrakiImlec, setSonrakiImlec] = useState<string | null>(null);
  const [durum, setDurum] = useState<Durum>('yukleniyor');
  const [sayfaYukleniyor, setSayfaYukleniyor] = useState(false);
  // onEndReached art arda tetiklenebildiği için aynı sayfanın iki kez istenmesini engeller.
  const istekSuruyor = useRef(false);

  // "Tekrar dene" bu sayacı artırır; ilk sayfa effect'i yeniden çalışır.
  const [deneme, setDeneme] = useState(0);

  // İlk sayfa. State yalnızca yanıt gelince güncellenir; ekran kapandıysa geç gelen yanıt yok sayılır.
  useEffect(() => {
    let iptal = false;
    istekSuruyor.current = true;
    kayitlarimiGetir()
      .then((sayfa) => {
        if (iptal) return;
        setKayitlar(sayfa.kayitlar);
        setSonrakiImlec(sayfa.sonrakiImlec);
        setDurum('hazir');
      })
      .catch((hata: unknown) => {
        if (iptal) return;
        console.error('Kayıtlarım ilk sayfa yüklenemedi', hata);
        setDurum('hata');
      })
      .finally(() => {
        istekSuruyor.current = false;
      });
    return () => {
      iptal = true;
    };
  }, [deneme]);

  const sonrakiSayfayiYukle = useCallback(async () => {
    if (istekSuruyor.current || sonrakiImlec === null) {
      return;
    }
    istekSuruyor.current = true;
    setSayfaYukleniyor(true);
    try {
      const sayfa = await kayitlarimiGetir({ imlec: sonrakiImlec });
      setKayitlar((onceki) => [...onceki, ...sayfa.kayitlar]);
      setSonrakiImlec(sayfa.sonrakiImlec);
    } catch (hata) {
      // Liste ekranda kalır; kullanıcı tekrar aşağı kaydırınca yeniden denenir.
      console.error('Kayıtlarım sonraki sayfa yüklenemedi', hata);
    } finally {
      istekSuruyor.current = false;
      setSayfaYukleniyor(false);
    }
  }, [sonrakiImlec]);

  const tekrarDene = useCallback(() => {
    setDurum('yukleniyor');
    setDeneme((onceki) => onceki + 1);
  }, []);

  if (durum === 'yukleniyor') {
    return (
      <View style={styles.orta}>
        <ActivityIndicator />
      </View>
    );
  }

  if (durum === 'hata') {
    return (
      <View style={styles.orta}>
        <Text style={styles.hataMetni}>Kayıtların yüklenemedi.</Text>
        <Pressable onPress={tekrarDene} accessibilityRole="button" style={styles.tekrarButon}>
          <Text style={styles.tekrarMetni}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  if (kayitlar.length === 0) {
    return <KayitlarimBosDurum onKayitOlustur={onKayitOlustur} />;
  }

  return (
    <FlatList
      data={kayitlar}
      keyExtractor={(kayit) => kayit.id}
      renderItem={({ item }) => <KayitKarti kayit={item} onPress={onKayitSec} />}
      contentContainerStyle={styles.liste}
      ItemSeparatorComponent={Ayirici}
      onEndReached={sonrakiSayfayiYukle}
      onEndReachedThreshold={0.5}
      ListFooterComponent={sayfaYukleniyor ? <ActivityIndicator style={styles.altYukleme} /> : undefined}
    />
  );
}

function Ayirici() {
  return <View style={styles.ayirici} />;
}

const styles = StyleSheet.create({
  liste: {
    padding: 16,
  },
  ayirici: {
    height: 12,
  },
  altYukleme: {
    marginVertical: 16,
  },
  orta: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  hataMetni: {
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
