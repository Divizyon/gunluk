import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT } from '../theme/fonts';

type Props = {
  /** "Kayıt oluştur" formunu açar; form 10 · GNL-1.1-T2'de yapılıyor. */
  onCreateRecord?: () => void;
};

// GNL-1.10 AC5: hiç kayıt yoksa boş durum mesajı ve "Kayıt oluştur" butonu.
export default function MyRecordsEmptyState({ onCreateRecord }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Henüz kaydın yok</Text>
      <Text style={styles.description}>Divizyon’daki gününü ilk kaydınla anlatmaya başla.</Text>
      <Pressable
        onPress={onCreateRecord}
        disabled={!onCreateRecord}
        accessibilityRole="button"
        accessibilityState={{ disabled: !onCreateRecord }}
        style={({ pressed }) => [styles.button, pressed && styles.pressed, !onCreateRecord && styles.disabled]}
      >
        <Text style={styles.buttonText}>Kayıt oluştur</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  title: {
    fontFamily: FONT.bold,
    fontSize: 18,
    color: '#1c1f24',
  },
  description: {
    fontFamily: FONT.regular,
    fontSize: 15,
    lineHeight: 21,
    color: '#5b6270',
    textAlign: 'center',
  },
  button: {
    marginTop: 8,
    backgroundColor: '#1c1f24',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  // Form ekranı (10 · GNL-1.1-T2) bağlanana kadar buton pasif görünür.
  disabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: '#fff',
    fontFamily: FONT.semibold,
    fontSize: 15,
  },
});
