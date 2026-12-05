import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import TalepDetayi from './src/components/TalepDetayi';
import TaleplerimListesi from './src/components/TaleplerimListesi';
import { ORNEK_TALEPLER } from './src/constants/taleplerim';

// Geçici: sekme/gezinme altyapısı kurulana kadar açılışta Taleplerim listesi gösterilir,
// detay da aynı ekranda açılır. Turuncu düğmeler yalnızca denemek içindir; gerçek ekranda olmayacak.
export default function App() {
  const [bosListe, setBosListe] = useState(false);
  // null: liste görünür; bir id: o talebin detayı açık.
  const [seciliId, setSeciliId] = useState<string | null>(null);

  if (seciliId !== null) {
    // Gerçekte talep veritabanından gelecek; görme yetkisi yoksa hiç gelmez (null).
    const talep = ORNEK_TALEPLER.find((t) => t.id === seciliId) ?? null;
    return (
      <View style={styles.container}>
        <TalepDetayi talep={talep} onGeri={() => setSeciliId(null)} />
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.denemeler}>
        <Pressable style={styles.deneme} onPress={() => setBosListe((b) => !b)}>
          <Text style={styles.denemeYazi}>
            Deneme: {bosListe ? 'dolu liste' : 'boş liste'}
          </Text>
        </Pressable>
        <Pressable style={styles.deneme} onPress={() => setSeciliId('yetkisiz-talep')}>
          <Text style={styles.denemeYazi}>Deneme: yetkisiz talep</Text>
        </Pressable>
      </View>
      <TaleplerimListesi
        talepler={bosListe ? [] : ORNEK_TALEPLER}
        onTalepOlustur={() =>
          Alert.alert('Talep oluştur (deneme)', 'Gezinme gelince burada talep formu açılacak.')
        }
        onTalepSec={(talep) => setSeciliId(talep.id)}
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
