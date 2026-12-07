// GEÇİCİ · Demo kişi ile giriş. Uygulama testinde e-posta kodu beklemeden hızlı ilerlemek için eklendi,
// ileride silinecek (ClickUp: "Demo giriş butonunu kaldır"). Kaldırmak için: bu klasörü (src/demo), giris/index.tsx'teki
// iki "DEMO" satırını ve .env.example'daki EXPO_PUBLIC_DEMO_ satırlarını sil. Başka hiçbir dosya buna bağlı değil.
//
// Yalnız geliştirme ortamında görünür: Expo Go / geliştirme sunucusu (__DEV__) ya da EAS dev profili
// (preview ortamında EXPO_PUBLIC_DEMO_LOGIN=true). Demo build'inde (production ortamı) bayrak yok, hiç render edilmez.
// Hesap bilgileri repoda değil: EXPO_PUBLIC_DEMO_EMAIL ve EXPO_PUBLIC_DEMO_PASSWORD .env.local'dan ya da EAS
// preview ortamından gelir (gunluk herkese açık bir repo). Değerler yoksa buton görünmez. Parola ekibe Slack'ten iletilir.
// Hesap divizyon-veri'deki 20261209289900_seed_gunluk_demo_kisi.sql ile açılır (Günlük katılımcısı, gerçek kişi değil).

import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { RENK } from '../giris/tema';
import { supabase } from '../lib/supabase';

const demoEmail = process.env.EXPO_PUBLIC_DEMO_EMAIL;
const demoPassword = process.env.EXPO_PUBLIC_DEMO_PASSWORD;
const demoEnabled = __DEV__ || process.env.EXPO_PUBLIC_DEMO_LOGIN === 'true';

export function DemoLoginButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!demoEnabled || !demoEmail || !demoPassword) {
    return null;
  }

  async function signIn() {
    setBusy(true);
    setFailed(false);
    // Başarılıysa OturumSaglayici yeni oturumu yakalar ve ana ekran açılır.
    const { error } = await supabase.auth.signInWithPassword({
      email: demoEmail!,
      password: demoPassword!,
    });
    setBusy(false);
    if (error) {
      console.error('Demo giriş başarısız', error);
      setFailed(true);
    }
  }

  return (
    <>
      <Pressable
        onPress={() => void signIn()}
        disabled={busy}
        accessibilityRole="button"
        accessibilityHint="Kod beklemeden demo hesabıyla giriş yapar"
        accessibilityState={{ disabled: busy, busy }}
        hitSlop={8}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        {busy ? <ActivityIndicator size="small" color={RENK.ikincil} /> : null}
        <Text style={styles.label}>Demo kişi ile gir</Text>
      </Pressable>
      {failed ? (
        <Text accessibilityRole="alert" style={styles.error}>
          Demo girişi yapılamadı. Demo hesabı bu ortamda olmayabilir.
        </Text>
      ) : null}
    </>
  );
}

// Göze batmayan metin bağlantısı: alttaki notla aynı boyut ve renk. Dokunma alanı 12 + 20 + 12 = 44 px.
const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 6,
    alignSelf: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  pressed: {
    opacity: 0.5,
  },
  label: {
    fontSize: 13,
    lineHeight: 20,
    color: RENK.ikincil,
  },
  error: {
    fontSize: 12,
    lineHeight: 17,
    color: RENK.hata,
    textAlign: 'center',
  },
});
