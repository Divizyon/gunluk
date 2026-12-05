import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import TaleplerimListesi from './src/components/TaleplerimListesi';
import { ORNEK_TALEPLER } from './src/constants/taleplerim';

// Geçici: sekme/gezinme altyapısı kurulana kadar açılışta Taleplerim listesi gösterilir.
// Turuncu düğme yalnızca denemek içindir; gerçek ekranda olmayacak.
export default function App() {
  const [bosListe, setBosListe] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.denemeler}>
        <Pressable style={styles.deneme} onPress={() => setBosListe((b) => !b)}>
          <Text style={styles.denemeYazi}>
            Deneme: {bosListe ? 'dolu liste' : 'boş liste'}
          </Text>
        </Pressable>
      </View>
      <TaleplerimListesi
        talepler={bosListe ? [] : ORNEK_TALEPLER}
        onTalepOlustur={() =>
          Alert.alert('Talep oluştur (deneme)', 'Gezinme gelince burada talep formu açılacak.')
        }
      />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 48 },
  denemeler: { flexDirection: 'row', gap: 8, marginHorizontal: 16 },
  deneme: { flex: 1, padding: 8, borderRadius: 6, backgroundColor: '#fff3e0' },
  denemeYazi: { fontSize: 13, color: '#e65100', textAlign: 'center' },
});
