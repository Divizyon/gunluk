import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';

type RecordHeaderProps = {
  title: string;
};

/**
 * Ekranın üstündeki geri oklu başlık. Native başlık kapalı tutulur (kök düzende headerShown: false);
 * böylece geri butonunda route adı ("index") görünmez ve içerik başlığın altında kalmaz.
 * Kayıtlarım'daki ScreenHeader ile aynı görünümdedir; o `dev`'e girince bununla değiştirilebilir.
 */
export default function RecordHeader({ title }: RecordHeaderProps) {
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Geri"
        hitSlop={8}
        style={styles.back}
      >
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 30,
    lineHeight: 32,
    color: RENK.metin,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: RENK.metin,
  },
});
