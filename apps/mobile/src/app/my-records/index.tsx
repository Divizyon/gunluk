import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MyRecordsScreen from '../../records/MyRecordsScreen';
import ScreenHeader, { RECORD_BACKGROUND } from '../../records/ScreenHeader';

// 20 · GNL-1.10-T2 · Kayıtlarım. "Kayıt oluştur" 10 · GNL-1.1-T2 ekranı gelince bağlanır.
export default function MyRecordsRoute() {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScreenHeader title="Kayıtlarım" />
      <MyRecordsScreen
        onSelectRecord={(record) =>
          router.push({ pathname: '/my-records/[id]', params: { id: record.id } })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: RECORD_BACKGROUND,
  },
});
