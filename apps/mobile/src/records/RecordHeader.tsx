import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';

type RecordHeaderProps = {
  title: string;
  /** Başlığın sağındaki ana eylem (ör. Kaydet). */
  right?: ReactNode;
};

/**
 * Ekranın üstündeki başlık: solda kapat (X) düğmesi, yanında ekran adı (tasarım: "Yeni kayıt").
 * Native başlık kapalı tutulur (kök düzende headerShown: false); böylece route adı ("index") görünmez
 * ve içerik başlığın altında kalmaz. Kayıtlarım'daki ScreenHeader ile aynı işi yapar; o `dev`'e girince
 * biri seçilir. X şimdilik `router.back()` ile kapatır; kaydedilmemiş metin onayı ayrı kararla eklenecek.
 */
export default function RecordHeader({ title, right }: RecordHeaderProps) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Kapat"
        style={styles.touchArea}
      >
        <View style={styles.circle}>
          <View style={[styles.bar, styles.barRising]} />
          <View style={[styles.bar, styles.barFalling]} />
        </View>
      </Pressable>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
  },
  // Dokunma alanı 44 × 44; görünen daire 40 (tasarım sistemi §7).
  touchArea: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: RENK.metin,
  },
  barRising: { transform: [{ rotate: '45deg' }] },
  barFalling: { transform: [{ rotate: '-45deg' }] },
  title: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    color: RENK.metin,
  },
});
