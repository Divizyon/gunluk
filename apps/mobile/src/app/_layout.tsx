import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { OturumSaglayici, useOturum } from '../oturum/OturumSaglayici';
import { lockLightTheme } from '../theme/lock-light-theme';
import ToastHost from '../ui/ToastHost';

// Tema açığa kilitli (koyu tema yok; Android'de arka plandan dönünce koyuya geçmesin). Bkz. theme/lock-light-theme.ts.
lockLightTheme();

// Uygulamanın kökü. Oturum varsa uygulama ekranları, yoksa giriş ekranları açılır (Stack.Protected).
// Yeni ekran ekleyen: oturum gerektiren route'u ilk Protected grubuna, girişten önce açılanı ikinciye yaz.
export default function KokDuzen() {
  return (
    <OturumSaglayici>
      <Gezinti />
      <ToastHost />
      <StatusBar style="dark" />
    </OturumSaglayici>
  );
}

function Gezinti() {
  const { oturum, yukleniyor } = useOturum();

  // Kayıtlı oturum telefondan okunurken giriş ekranı bir an görünüp kaybolmasın.
  if (yukleniyor) {
    return (
      <View style={styles.yukleniyor}>
        <ActivityIndicator color={RENK.metin} />
      </View>
    );
  }

  const girisVar = oturum !== null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: RENK.zemin } }}>
      <Stack.Protected guard={girisVar}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="create-record" />
        <Stack.Screen name="my-records/index" />
        <Stack.Screen name="my-records/[id]" />
        {/* Talep formu ve talep detayı, sekme çubuğunun üstünde açılır. */}
        <Stack.Screen name="requests/new" />
        <Stack.Screen name="requests/[id]" />
        <Stack.Screen name="requests/edit/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!girisVar}>
        <Stack.Screen name="giris/index" />
        <Stack.Screen name="giris/kod" />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  yukleniyor: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.zemin,
  },
});
