import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import GlassButton from '../ui/glass/GlassButton';
import Icon from '../ui/Icon';
import TabScene from '../ui/TabScene';
import MyRequestsPanel from './MyRequestsPanel';

/**
 * TALEPLERİM (alt bar sekmesi, docs/tasarim/design-rules.md §8): başlık solda, ana eylem "Talep oluştur" sağ üstte
 * turuncu cam düğme. Liste ve filtre MyRequestsPanel'dedir (arama + cam filtre düğmeleri 3/5 adımında gelir).
 */
export default function MyRequestsScreen() {
  return (
    <TabScene>
      <SafeAreaView style={styles.screen} edges={['top']}>
        <View style={styles.titleRow}>
          <Text style={styles.title} accessibilityRole="header">
            Taleplerim
          </Text>
          <GlassButton
            testID="create-request-button"
            label="Talep oluştur"
            height={48}
            onPress={() => router.push('/requests/new')}
            icon={<Icon name="plus" color={RENK.turuncuUstu} size={20} />}
          />
        </View>
        <MyRequestsPanel />
      </SafeAreaView>
    </TabScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: { flex: 1, fontFamily: FONT.bold, fontSize: 28, lineHeight: 32, letterSpacing: -0.56, color: RENK.metin },
});
