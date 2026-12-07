import { Redirect, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import RecordDetailScreen from '../../records/RecordDetailScreen';
import ScreenHeader, { RECORD_BACKGROUND } from '../../records/ScreenHeader';

// 21 · GNL-1.10-T3 · Kayıt detayı.
export default function RecordDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    return <Redirect href="/my-records" />;
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScreenHeader title="Kayıt" />
      <RecordDetailScreen key={id} recordId={id} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: RECORD_BACKGROUND,
  },
});
