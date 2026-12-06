import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { ORNEK_TALEPLER } from '../../requests/my-requests';
import MyRequestsList from '../../requests/MyRequestsList';

// Taleplerim listesi (GNL-2.6-T2).
// Şimdilik ÖRNEK veriyle çalışır; gerçek talepler 09 · Taleplerim sorgusu (GNL-2.6-T1) ile gelecek.
// Turuncu düğmeler yalnızca denemek içindir; gerçek veriye geçince kalkar.
export default function MyRequestsScreen() {
  const [bosListe, setBosListe] = useState(false);

  return (
    <SafeAreaView style={styles.ekran}>
      <View style={styles.denemeler}>
        <Pressable style={styles.deneme} onPress={() => setBosListe((b) => !b)}>
          <Text style={styles.denemeYazi}>Deneme: {bosListe ? 'dolu liste' : 'boş liste'}</Text>
        </Pressable>
        <Pressable style={styles.deneme} onPress={() => router.push('/requests/yetkisiz-talep')}>
          <Text style={styles.denemeYazi}>Deneme: yetkisiz talep</Text>
        </Pressable>
      </View>
      <MyRequestsList
        talepler={bosListe ? [] : ORNEK_TALEPLER}
        onTalepOlustur={() => router.push('/requests/new')}
        onTalepSec={(talep) => router.push({ pathname: '/requests/[id]', params: { id: talep.id } })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: RENK.zemin },
  denemeler: { flexDirection: 'row', gap: 8, marginHorizontal: 16 },
  deneme: { flex: 1, padding: 8, borderRadius: 6, backgroundColor: '#fff3e0' },
  denemeYazi: { fontSize: 13, color: '#e65100', textAlign: 'center' },
});
