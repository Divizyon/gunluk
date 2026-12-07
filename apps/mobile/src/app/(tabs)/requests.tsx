import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { SAMPLE_REQUESTS } from '../../requests/my-requests';
import MyRequestsList from '../../requests/MyRequestsList';

// Talepler sekmesi: Taleplerim listesi (GNL-2.6-T2). "Talep oluştur" formu ayrı ekranda açar
// (requests/new.tsx, GNL-2.1-T4); detay requests/[id].tsx.
// Şimdilik ÖRNEK veriyle çalışır; gerçek talepler 09 · Taleplerim sorgusu (GNL-2.6-T1) ile gelecek.
// Turuncu düğmeler yalnızca denemek içindir; gerçek veriye geçince kalkar.
export default function RequestsTab() {
  const [showEmpty, setShowEmpty] = useState(false);

  return (
    // Alttaki boşluğu sekme çubuğu bırakır; burada yalnız üst ve yanlar.
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={styles.samples}>
        <Pressable style={styles.sample} onPress={() => setShowEmpty((v) => !v)}>
          <Text style={styles.sampleText}>Deneme: {showEmpty ? 'dolu liste' : 'boş liste'}</Text>
        </Pressable>
        <Pressable style={styles.sample} onPress={() => router.push('/requests/yetkisiz-talep')}>
          <Text style={styles.sampleText}>Deneme: yetkisiz talep</Text>
        </Pressable>
      </View>
      <MyRequestsList
        requests={showEmpty ? [] : SAMPLE_REQUESTS}
        onCreateRequest={() => router.push('/requests/new')}
        onSelectRequest={(request) =>
          router.push({ pathname: '/requests/[id]', params: { id: request.id } })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
  samples: { flexDirection: 'row', gap: 8, marginHorizontal: 16 },
  sample: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#fff3e0',
  },
  sampleText: { fontSize: 13, color: '#e65100', textAlign: 'center' },
});
