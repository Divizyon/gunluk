import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  AlanHatasi,
  AnaButon,
  GirisKahraman,
  GirisKarti,
  KodKutulari,
  UyariKutusu,
  VARSAYILAN_GIRIS_RENGI,
  girisStilleri as s,
  type GirisRengi,
} from '../../giris/GirisBilesenleri';
import { rememberSquad, rememberedSquadFor } from '../../giris/remembered-squad';
import { squadIdentity } from '../../feed/squad-identity';
import type { GirisHatasi } from '../../giris/giris-islemleri';
import {
  TEKRAR_GONDERME_SANIYE,
  epostayiGizle,
  CODE_LENGTH,
  kodGonder,
  koduDogrula,
} from '../../giris/giris-islemleri';
import { RENK } from '../../giris/tema';
import Text from '../../ui/AppText';
import StackScene from '../../ui/StackScene';

// 40 · Giriş ekranı, adım 2: kod. Tasarım: Giris-Kod, -Dogrulaniyor, -Yanlis, -Suresi-Doldu, Giris-Cok-Deneme.
export default function KodEkrani() {
  const { eposta } = useLocalSearchParams<{ eposta: string }>();
  const [kod, setKod] = useState('');
  const [dogrulaniyor, setDogrulaniyor] = useState(false);
  const [hata, setHata] = useState<GirisHatasi | null>(null);
  const [kalanSaniye, setKalanSaniye] = useState(TEKRAR_GONDERME_SANIYE);
  const [yenidenGonderiliyor, setYenidenGonderiliyor] = useState(false);
  const [renk, setRenk] = useState<GirisRengi>(VARSAYILAN_GIRIS_RENGI);

  // Bu telefonda aynı e-postayla daha önce giriş yapıldıysa ekran o kişinin squad rengine geçer.
  useEffect(() => {
    if (!eposta) return;
    let iptal = false;
    void rememberedSquadFor(eposta).then((squadAdi) => {
      const kimlik = squadIdentity(squadAdi);
      if (!iptal && kimlik) setRenk({ renk: kimlik.color, yumusak: kimlik.soft, squadAdi: kimlik.name });
    });
    return () => {
      iptal = true;
    };
  }, [eposta]);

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
      // Bir sonraki girişte kod ekranı squad renginde açılsın.
      await rememberSquad(eposta);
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

  return (
    <StackScene>
      <KeyboardAvoidingView
        style={styles.doldur}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={styles.tasabilir} contentContainerStyle={[s.icerik, styles.icerik]} keyboardShouldPersistTaps="handled">
          <GirisKahraman
            renk={renk}
            baslik="Kodu gir"
            altBaslik={`${epostayiGizle(eposta)} adresine ${CODE_LENGTH} haneli bir kod gönderdik.`}
            onGeri={() => router.back()}
          />

          <GirisKarti>
            {hata === 'baglanti' ? (
              <UyariKutusu baglantiYok>İnternet bağlantısı yok. Bağlandığında tekrar dene.</UyariKutusu>
            ) : null}
            {hata === 'cok-deneme' ? (
              <UyariKutusu>
                Çok fazla deneme yaptın. Güvenliğin için biraz bekleyip yeni bir kod iste.
              </UyariKutusu>
            ) : null}
            {/* Her hane ayrı kutuda; kod otomatik doldurma ve yapıştırma görünmez tek alanda çalışır. */}
            <KodKutulari
              uzunluk={CODE_LENGTH}
              deger={kod}
              onChange={(rakamlar) => {
                setKod(rakamlar);
                if (hata) setHata(null);
              }}
              onTamam={() => kodTamam && !dogrulaniyor && void dogrula(kod)}
              hatali={hata === 'gecersiz-kod'}
              renk={renk.renk}
              pasif={dogrulaniyor}
            />
            {hata === 'gecersiz-kod' ? (
              <AlanHatasi>Kod yanlış ya da süresi dolmuş. Tekrar dene ya da yeni bir kod iste.</AlanHatasi>
            ) : null}
            {hata === 'bilinmeyen' ? <AlanHatasi>Giriş yapılamadı. Biraz sonra tekrar dene.</AlanHatasi> : null}

            <AnaButon
              baslik={dogrulaniyor ? 'Doğrulanıyor' : 'Giriş yap'}
              onPress={() => void dogrula(kod)}
              pasif={!kodTamam}
              mesgul={dogrulaniyor}
              renk={renk.renk}
            />
            <View style={styles.satir}>
              <Text style={styles.sayac}>Kod gelmedi mi?</Text>
              {kalanSaniye > 0 ? (
                <Text style={styles.sayac}>Tekrar gönder · {sureyiBicimle(kalanSaniye)}</Text>
              ) : (
                <Pressable onPress={() => void tekrarGonder()} disabled={yenidenGonderiliyor} accessibilityRole="button">
                  <Text style={[s.baglantiMetni, { color: renk.renk }]}>
                    {yenidenGonderiliyor ? 'Gönderiliyor…' : 'Tekrar gönder'}
                  </Text>
                </Pressable>
              )}
            </View>
          </GirisKarti>
        </ScrollView>
      </KeyboardAvoidingView>
    </StackScene>
  );
}

/** 42 → "0:42" */
function sureyiBicimle(saniye: number): string {
  return `${Math.floor(saniye / 60)}:${String(saniye % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  doldur: { flex: 1 },
  // Üstteki renkli zemin durum çubuğunun arkasına taşabilsin.
  tasabilir: { overflow: 'visible' },
  icerik: { paddingTop: 0 },
  satir: {
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  sayac: {
    fontSize: 14,
    lineHeight: 20,
    color: RENK.ikincil,
    paddingVertical: 12,
  },
});
