import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  baslik: string;
};

/** Kayıt ekranlarının geri oklu üst satırı. Android geri tuşunu Stack zaten karşılar. */
export default function UstBaslik({ baslik }: Props) {
  return (
    <View style={styles.ust}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Geri"
        hitSlop={8}
        style={styles.geri}
      >
        <Text style={styles.geriOk}>‹</Text>
      </Pressable>
      <Text style={styles.baslik} accessibilityRole="header" numberOfLines={1}>
        {baslik}
      </Text>
    </View>
  );
}

/** Kayıt ekranlarının zemini; kartlar beyaz. */
export const KAYIT_ZEMINI = '#F6F7F9';

const styles = StyleSheet.create({
  ust: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  geri: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geriOk: {
    fontSize: 30,
    lineHeight: 32,
    color: '#1C1F24',
  },
  baslik: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1F24',
  },
});
