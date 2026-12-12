import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { formatLongDate } from '../records/record-date';
import { useToday } from '../records/use-today';
import { BOTTOM_BAR_SPACE } from '../ui/glass/layout';
import ScreenHeader from '../ui/ScreenHeader';
import SegmentedTabs from '../ui/SegmentedTabs';
import SkeletonCard from '../ui/SkeletonCard';
import StatusMessage from '../ui/StatusMessage';
import TabScene from '../ui/TabScene';
import FeedCard from './FeedCard';
import { fetchFeed, type FeedEntry, type FeedScope } from './feed-query';

// "Kimin kayıtları" segmenti (tasarım: "Akış"). Hepsi = programdaki herkes, Ekibim = squad'ım, Benim = yalnız ben.
const SEGMENTS = [
  { key: 'all', label: 'Hepsi' },
  { key: 'squad', label: 'Ekibim' },
  { key: 'mine', label: 'Benim' },
] as const;

const EMPTY_MESSAGES: Record<FeedScope, { title: string; body: string }> = {
  all: { title: 'Henüz kayıt yok', body: "İlk kaydı Günlük'ten sen ekleyebilirsin." },
  squad: { title: 'Ekibinde henüz kayıt yok', body: 'Ekip arkadaşların kayıt oluşturunca burada görünür.' },
  mine: { title: 'Henüz kaydın yok', body: "Günlük'ten ilk kaydını ekleyebilirsin." },
};

/**
 * AKIŞ (ana ekran): girişten sonra açılan ilk ekran. Programdaki kayıtlar yeniden eskiye listelenir;
 * segment yalnız listeyi daraltır. Beğeni/yorum, tür süzgeci ve bildirim ikonu onay bekleyen task'larda (K-08).
 */
export default function FeedScreen() {
  const today = useToday();
  const [scope, setScope] = useState<FeedScope>('all');

  // Sonuç hangi segmentin olduğunu da taşır; segment değişince eski segmentin listesi yenisi gelene dek gösterilmez.
  const load = useCallback(async () => ({ scope, entries: await fetchFeed(scope) }), [scope]);
  const { data, failed, loading, refreshing, reload, refresh } = useAsyncData(load);
  useReloadOnFocus(reload);

  const entries: FeedEntry[] | null = data && data.scope === scope ? data.entries : null;

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={refresh}
      tintColor={RENK.metin}
      colors={[RENK.metin]}
    />
  );

  return (
    <TabScene>
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader title="Akış" subtitle={formatLongDate(today)} subtitleTestID="feed-date" />
        <SegmentedTabs label="Kimin kayıtları" items={SEGMENTS} value={scope} onChange={setScope} />
      </View>

      {entries === null && !loading && failed ? (
        <View style={styles.centered}>
          <StatusMessage
            testID="feed-error"
            title="Kayıtlar yüklenemedi"
            body="Bağlantını kontrol edip tekrar dene."
            actionLabel="Tekrar dene"
            onAction={reload}
          />
        </View>
      ) : entries === null ? (
        <View testID="feed-loading" style={styles.list}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <FlatList
          testID="feed-list"
          data={entries}
          keyExtractor={(entry) => entry.id}
          renderItem={({ item }) => <FeedCard entry={item} today={today} />}
          ItemSeparatorComponent={Separator}
          ListHeaderComponent={
            failed ? <Text style={styles.staleNotice}>Liste yenilenemedi; aşağı çekip tekrar dene.</Text> : undefined
          }
          ListEmptyComponent={
            <StatusMessage testID="feed-empty" title={EMPTY_MESSAGES[scope].title} body={EMPTY_MESSAGES[scope].body} />
          }
          contentContainerStyle={styles.listContent}
          refreshControl={refreshControl}
        />
      )}
    </SafeAreaView>
    </TabScene>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

// Ölçüler tasarım sisteminden: liste ekranı kenarı 16, bölümler arası 16, kartlar arası 16.
const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 16, gap: 16 },
  list: { paddingHorizontal: 16, gap: 16 },
  listContent: { paddingHorizontal: 16, paddingBottom: BOTTOM_BAR_SPACE, flexGrow: 1 },
  separator: { height: 16 },
  centered: { flex: 1, justifyContent: 'center' },
  staleNotice: { marginBottom: 12, fontSize: 13, lineHeight: 18, fontWeight: '600', color: RENK.hata },
});
