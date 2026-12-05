import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
};

/** Kayıt ekranlarının geri oklu üst satırı. Android geri tuşunu Stack zaten karşılar. */
export default function ScreenHeader({ title }: Props) {
  return (
    <View style={styles.header}>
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

/** Kayıt ekranlarının zemini; kartlar beyaz. */
export const RECORD_BACKGROUND = '#F6F7F9';

const styles = StyleSheet.create({
  header: {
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
    color: '#1C1F24',
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1F24',
  },
});
