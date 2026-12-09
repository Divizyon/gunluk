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
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Text style={styles.backArrow}>‹</Text>
      </Pressable>
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

/** Kayıt ekranlarının zemini (tasarım: #FEFEFE); kartlar beyaz ve gölgeli. */
export const RECORD_BACKGROUND = '#FEFEFE';

// Tasarım: kenarlıklı yuvarlak 44 px geri düğmesi, yanında 17 px kalın başlık.
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 8,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E3E6ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  backArrow: {
    fontSize: 26,
    lineHeight: 28,
    marginTop: -2,
    color: '#212121',
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#212121',
  },
});
