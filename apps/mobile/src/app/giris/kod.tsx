import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AlanHatasi, AnaButon, UyariKutusu, girisStilleri as s } from '../../giris/GirisBilesenleri';
import type { GirisHatasi } from '../../giris/giris-islemleri';
import {
  TEKRAR_GONDERME_SANIYE,
  epostayiGizle,
  CODE_LENGTH,
  kodGonder,
  koduDogrula,
} from '../../giris/giris-islemleri';
import { RENK } from '../../giris/tema';

// 40 · Giriş ekranı, adım 2: kod. Tasarım: Giris-Kod, -Dogrulaniyor, -Yanlis, -Suresi-Doldu, Giris-Cok-Deneme.
export default function KodEkrani() {
  const { eposta } = useLocalSearchParams<{ eposta: string }>();
  const [kod, setKod] = useState('');
  const [dogrulaniyor, setDogrulaniyor] = useState(false);
  const [hata, setHata] = useState<GirisHatasi | null>(null);
  const [kalanSaniye, setKalanSaniye] = useState(TEKRAR_GONDERME_SANIYE);
  const [yenidenGonderiliyor, setYenidenGonderiliyor] = useState(false);

  // "Kodu tekrar gönder" geri sayımı.
  useEffect(() => {
    if (kalanSaniye <= 0) return;
    const zamanlayici = setTimeout(() => setKalanSaniye((saniye) => saniye - 1), 1000);
    return () => clearTimeout(zamanlayici);
  }, [kalanSaniye]);

  if (!eposta) {
    // Ekran e-posta olmadan açıldıysa (ör. geri tuşu geçmişi) ilk adıma dön.
    return <Redirect href="/giris" />;
  }

  async function dogrula(girilenKod: string) {
    setDogrulaniyor(true);
    setHata(null);
    const sonuc = await koduDogrula(eposta, girilenKod);
    setDogrulaniyor(false);
    if (sonuc.tamam) {
      // Oturum açıldı; kök düzen (Stack.Protected) uygulama ekranlarına geçer.
      router.replace('/');
    } else {
      setHata(sonuc.hata);
    }
  }

  async function tekrarGonder() {
    setYenidenGonderiliyor(true);
    setHata(null);
    setKod('');
    const sonuc = await kodGonder(eposta);
    setYenidenGonderiliyor(false);
    if (sonuc.tamam) {
      setKalanSaniye(TEKRAR_GONDERME_SANIYE);
    } else {
      setHata(sonuc.hata);
    }
  }

  const kodTamam = kod.length === CODE_LENGTH;
  const kodHatali = hata === 'gecersiz-kod' || hata === 'bilinmeyen';

  return (
    <SafeAreaView style={s.ekran}>
      <KeyboardAvoidingView
        style={s.ekran}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={s.icerik} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Geri"
            hitSlop={8}
            style={styles.geri}
          >
            <Text style={styles.geriOk}>‹</Text>
          </Pressable>

          <Text style={s.baslik} accessibilityRole="header">
            Kodu gir
          </Text>
          <Text style={s.aciklama}>
            <Text style={styles.kalin}>{epostayiGizle(eposta)}</Text> adresine {CODE_LENGTH} haneli bir
            kod gönderdik.
          </Text>

          {hata === 'baglanti' ? (
            <UyariKutusu>İnternet bağlantısı yok. Bağlandığında tekrar dene.</UyariKutusu>
          ) : null}
          {hata === 'cok-deneme' ? (
            <UyariKutusu>
              Çok fazla deneme yaptın. Güvenliğin için biraz bekleyip yeni bir kod iste.
            </UyariKutusu>
          ) : null}

          <Text style={s.etiket} nativeID="kod-etiketi">
            {CODE_LENGTH} haneli kod
          </Text>
          <TextInput
            value={kod}
            onChangeText={(metin) => {
              const rakamlar = metin.replace(/\D/g, '').slice(0, CODE_LENGTH);
              setKod(rakamlar);
              if (hata) setHata(null);
            }}
            onSubmitEditing={() => kodTamam && !dogrulaniyor && void dogrula(kod)}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            autoFocus
            editable={!dogrulaniyor}
            accessibilityLabelledBy="kod-etiketi"
            style={[s.girdi, styles.kodGirdisi, s.girdiOdakli, kodHatali && s.girdiHatali]}
          />
          {hata === 'gecersiz-kod' ? (
            <AlanHatasi>Kod yanlış ya da süresi dolmuş. Tekrar dene ya da yeni bir kod iste.</AlanHatasi>
          ) : hata === 'bilinmeyen' ? (
            <AlanHatasi>Giriş yapılamadı. Biraz sonra tekrar dene.</AlanHatasi>
          ) : (
            <Text style={styles.ipucu}>Kodu e-postandan kopyalayıp yapıştırabilirsin.</Text>
          )}

          <View style={styles.satir}>
            {kalanSaniye > 0 ? (
              <Text style={styles.sayac}>Kodu tekrar gönder · {sureyiBicimle(kalanSaniye)}</Text>
            ) : (
              <Pressable
                onPress={() => void tekrarGonder()}
                disabled={yenidenGonderiliyor}
                accessibilityRole="button"
              >
                <Text style={s.baglantiMetni}>
                  {yenidenGonderiliyor ? 'Gönderiliyor…' : 'Kodu tekrar gönder'}
                </Text>
              </Pressable>
            )}
            <Pressable onPress={() => router.back()} accessibilityRole="button">
              <Text style={s.baglantiMetni}>E-postayı değiştir</Text>
            </Pressable>
          </View>

          <AnaButon
            baslik={dogrulaniyor ? 'Doğrulanıyor' : 'Giriş yap'}
            onPress={() => void dogrula(kod)}
            pasif={!kodTamam}
            mesgul={dogrulaniyor}
          />

          <Text style={s.altNot}>Kod gelmediyse gereksiz klasörüne bak.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** 42 → "0:42" */
function sureyiBicimle(saniye: number): string {
  return `${Math.floor(saniye / 60)}:${String(saniye % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  geri: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: RENK.kenar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geriOk: {
    fontSize: 26,
    lineHeight: 28,
    color: RENK.metin,
  },
  kalin: {
    fontWeight: '700',
    color: RENK.metin,
  },
  kodGirdisi: {
    height: 60,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 12,
  },
  ipucu: {
    marginTop: 8,
    fontSize: 13,
    color: RENK.ikincil,
  },
  satir: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sayac: {
    fontSize: 14,
    lineHeight: 20,
    color: RENK.ikincil,
    paddingVertical: 12,
  },
});
