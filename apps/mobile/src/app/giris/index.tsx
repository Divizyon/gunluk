import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { AlanHatasi, AnaButon, GirisKahraman, GirisKarti, UyariKutusu, girisStilleri as s } from '../../giris/GirisBilesenleri';
import type { GirisHatasi } from '../../giris/giris-islemleri';
import { epostaGecerliMi, CODE_LENGTH, kodGonder } from '../../giris/giris-islemleri';
import Text from '../../ui/AppText';
import GlassField from '../../ui/glass/GlassField';
import StackScene from '../../ui/StackScene';

// 40 · Giriş ekranı, adım 1: e-posta. Tasarım: Giris-Eposta, -Dolu, -Gonderiliyor, -Kayitsiz, Giris-Baglanti-Yok.
export default function EpostaEkrani() {
  const [eposta, setEposta] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [hata, setHata] = useState<GirisHatasi | null>(null);

  const temizEposta = eposta.trim().toLowerCase();
  const gecerli = epostaGecerliMi(temizEposta);

  async function gonder() {
    setGonderiliyor(true);
    setHata(null);
    const sonuc = await kodGonder(temizEposta);
    setGonderiliyor(false);
    if (sonuc.tamam) {
      router.push({ pathname: '/giris/kod', params: { eposta: temizEposta } });
    } else {
      setHata(sonuc.hata);
    }
  }

  const butonBasligi = gonderiliyor
    ? 'Kod gönderiliyor'
    : hata === 'baglanti'
      ? 'Tekrar dene'
      : 'Kod gönder';

  return (
    <StackScene>
      <KeyboardAvoidingView
        style={styles.doldur}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={styles.tasabilir} contentContainerStyle={[s.icerik, styles.icerik]} keyboardShouldPersistTaps="handled">
          <GirisKahraman baslik="Hoş geldin" altBaslik="Günlüğüne devam etmek için giriş yap" />

          <GirisKarti>
            {hata === 'baglanti' ? (
              <UyariKutusu baglantiYok>İnternet bağlantısı yok. Bağlandığında tekrar dene.</UyariKutusu>
            ) : null}
            {hata === 'cok-deneme' ? (
              <UyariKutusu>Çok fazla deneme yaptın. Biraz bekleyip tekrar dene.</UyariKutusu>
            ) : null}
            <GlassField
              label="E-posta"
              value={eposta}
              onChangeText={(metin) => {
                setEposta(metin);
                if (hata) setHata(null);
              }}
              onSubmitEditing={() => gecerli && !gonderiliyor && void gonder()}
              placeholder="ad@ornek.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              editable={!gonderiliyor}
            />
            {hata === 'kayitsiz' ? (
              <AlanHatasi>Bu e-posta Divizyon’da kayıtlı değil. Programa kaydolduğun adresi dene.</AlanHatasi>
            ) : null}
            {hata === 'bilinmeyen' ? (
              <AlanHatasi>Kod gönderilemedi. Biraz sonra tekrar dene.</AlanHatasi>
            ) : null}

            <AnaButon
              baslik={butonBasligi}
              onPress={() => void gonder()}
              pasif={!gecerli}
              mesgul={gonderiliyor}
            />
            <Text style={[s.altNot, styles.ortala]}>
              Şifre yok. Divizyon’a kayıtlı e-postana {CODE_LENGTH} haneli bir kod göndeririz.
            </Text>
          </GirisKarti>
        </ScrollView>
      </KeyboardAvoidingView>
    </StackScene>
  );
}

const styles = StyleSheet.create({
  doldur: { flex: 1 },
  ortala: { textAlign: 'center' },
  // Üstteki renkli zemin durum çubuğunun, alttaki cam sayfa ekranın alt kenarının arkasına taşabilsin.
  tasabilir: { overflow: 'visible' },
  icerik: { paddingTop: 0 },
});
