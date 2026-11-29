import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { UYGULAMA_ADI } from '@gunluk/shared';

// Boş iskelet: ortak paketten (@gunluk/shared) okunan uygulama adını gösterir.
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.baslik}>{UYGULAMA_ADI}</Text>
      <Text>Mobil iskelet çalışıyor.</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  baslik: {
    fontSize: 22,
    fontWeight: '700',
  },
});
