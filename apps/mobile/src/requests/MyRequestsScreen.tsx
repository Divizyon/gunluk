import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AddButton from '../ui/AddButton';
import TabScene from '../ui/TabScene';
import MyRequestsPanel from './MyRequestsPanel';

/**
 * TALEPLER (alt bar sekmesi, docs/tasarim/design-rules.md §8; 34 · GNL-2.R2, önceden "Taleplerim"): başlık solda,
 * altında "X talep · Y açık", ana eylem "Talep oluştur" alt barda Profil'in üstündeki yuvarlak + düğmesi. Arama, filtre düğmeleri ve
 * liste MyRequestsPanel'dedir. Dosya ve rota adları (my-requests) değişmedi.
 */
export default function MyRequestsScreen() {
  return (
    <TabScene>
      <SafeAreaView style={styles.screen} edges={['top']}>
        {/* Başlık, özet, arama ve süzgeçler MyRequestsPanel'in üst alanında (MyRequestsFilterBar). */}
        <MyRequestsPanel />
      </SafeAreaView>
      <AddButton testID="create-request-button" accessibilityLabel="Talep oluştur" onPress={() => router.push('/requests/new')} />
    </TabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
