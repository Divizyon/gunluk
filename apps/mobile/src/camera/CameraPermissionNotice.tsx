import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';

type Props = {
  onDismiss: () => void;
};

/** Kamera izni yokken gösterilir; kullanıcı ayarlara gidebilir ya da görselsiz devam eder. */
export default function CameraPermissionNotice({ onDismiss }: Props) {
  const [error, setError] = useState<string | null>(null);

  async function openSettings() {
    setError(null);
    try {
      await Linking.openSettings();
    } catch (e) {
      console.error('Ayarlar açılamadı', e);
      setError('Ayarlar açılamadı. Telefonun ayarlarından Günlük için kamera iznini açabilirsin.');
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.icon} />
        <Text style={styles.title} accessibilityRole="header">
          Kamera izni gerekiyor
        </Text>
        <Text style={styles.body}>
          Görsel eklemek için Günlük’ün kameraya erişmesine izin vermen gerekiyor. İzni telefonun
          ayarlarından açabilirsin. Dilersen görsel eklemeden de kaydı tamamlayabilirsin.
        </Text>
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </View>
      <Pressable
        onPress={openSettings}
        accessibilityRole="button"
        accessibilityLabel="Ayarları aç"
        style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
      >
        <Text style={styles.primaryText}>Ayarları aç</Text>
      </Pressable>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Görselsiz devam et"
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
      >
        <Text style={styles.secondaryText}>Görselsiz devam et</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin, paddingHorizontal: 24, paddingBottom: 24 },
  center: { flex: 1, justifyContent: 'center', gap: 14 },
  icon: { width: 64, height: 64, borderRadius: 32, backgroundColor: RENK.yumusak },
  title: { marginTop: 10, fontSize: 26, lineHeight: 32, fontWeight: '700', color: RENK.metin },
  body: { fontSize: 15, lineHeight: 23, color: RENK.ikincil },
  error: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 14,
    color: RENK.hata,
    backgroundColor: RENK.hataZemin,
  },
  primary: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.vurgu,
  },
  primaryText: { fontSize: 16, fontWeight: '700', color: RENK.metin },
  secondary: {
    minHeight: 52,
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENK.kenar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { fontSize: 16, fontWeight: '600', color: RENK.metin },
  pressed: { opacity: 0.7 },
});
