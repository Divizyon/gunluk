import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  /** "Kayıt oluştur" formunu açar; form 10 · GNL-1.1-T2'de yapılıyor. */
  onKayitOlustur?: () => void;
};

// GNL-1.10 AC5: hiç kayıt yoksa boş durum mesajı ve "Kayıt oluştur" butonu.
export default function KayitlarimBosDurum({ onKayitOlustur }: Props) {
  return (
    <View style={styles.kapsayici}>
      <Text style={styles.baslik}>Henüz kayıt yok</Text>
      <Text style={styles.aciklama}>Divizyon’daki gününü ilk kaydınla anlatmaya başla.</Text>
      <Pressable
        onPress={onKayitOlustur}
        disabled={!onKayitOlustur}
        accessibilityRole="button"
        style={({ pressed }) => [styles.buton, pressed && styles.basili]}
      >
        <Text style={styles.butonMetni}>Kayıt oluştur</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  baslik: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1c1f24',
  },
  aciklama: {
    fontSize: 15,
    lineHeight: 21,
    color: '#5b6270',
    textAlign: 'center',
  },
  buton: {
    marginTop: 8,
    backgroundColor: '#1c1f24',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  basili: {
    opacity: 0.7,
  },
  butonMetni: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
