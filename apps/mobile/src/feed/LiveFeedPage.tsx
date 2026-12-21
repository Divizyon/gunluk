import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { formatDayMonth } from '../calendar/calendar-grid';
import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import LiveMasonry from '../live/LiveMasonry';
import LiveDayPicker, { previousDay } from '../live/LiveDayPicker';
import { loadLivePostDays, loadLivePostsOnDay, onLivePostsChange } from '../live/live-store';
import { fetchProfile } from '../profile/profile-query';
import { todayInIstanbul } from '../records/record-date';
import { BOTTOM_BAR_SPACE } from '../ui/glass/layout';
import StatusMessage from '../ui/StatusMessage';

/** Bir sayfada gelen paylaşım sayısı; listenin sonuna yaklaşınca bir sonraki sayfa eklenir. */
const PAGE_SIZE = 12;
/** Listenin sonuna bu kadar kala (pt) sıradaki sayfa istenir. */
const PREFETCH_DISTANCE = 600;
/** Ekranın iki yanındaki boşluk; ızgara sütunları buna göre hesaplanır. */
const SIDE = 16;

// Anlık Akış sekmesi (revizyon task 14, 17, 18). Üstte gün seçici (paylaşım kartı 20 Aralık'ta alt bardaki + seçimine taşındı) (Bugün, Dün, tarih; varsayılan Bugün),
// altında o günün paylaşımları en yeniden eskiye iki sütunlu ızgarada (LiveMasonry; 20 Aralık: kart destesi kaldırıldı).
// Aşağı kaydırdıkça sıradaki sayfa eklenir, aşağı çekince yenilenir, paylaşıma dokununca ayrıntısı alttan açılır. Gün sınırı İstanbul saatine göre.
// Prototipte paylaşımlar yalnız bu telefonda (live-store). Kendi kaydırma alanı var; Topluluk sekmesinden bağımsız.
export default function LiveFeedPage() {
  const [today] = useState(() => todayInIstanbul());
  const [day, setDay] = useState(today);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const load = useCallback(() => loadLivePostsOnDay(day, limit), [day, limit]);
  const { data, loading, failed, refreshing, reload, refresh } = useAsyncData(load);
  const days = useAsyncData(loadLivePostDays);
  const me = useAsyncData(fetchProfile);
  const reloadDays = days.reload;
  const reloadAll = useCallback(() => {
    reload();
    reloadDays();
  }, [reload, reloadDays]);
  useReloadOnFocus(reloadAll);
  useEffect(() => onLivePostsChange(reloadAll), [reloadAll]);

  const pickDay = useCallback((next: string) => {
    setDay(next);
    setLimit(PAGE_SIZE);
  }, []);
  const onRefresh = useCallback(() => {
    refresh();
    reloadDays();
  }, [refresh, reloadDays]);
  const loadMore = useCallback(() => {
    if (data?.hasMore && !loading) setLimit((current) => current + PAGE_SIZE);
  }, [data?.hasMore, loading]);
  const openShare = useCallback(() => router.push('/live-share'), []);

  const posts = data?.posts ?? [];
  const loadingMore = loading && !refreshing && posts.length > 0 && limit > posts.length;

  return (
    <>
      <ScrollView
        testID="live-feed"
        contentContainerStyle={styles.content}
        scrollEventThrottle={200}
        onScroll={({ nativeEvent: { layoutMeasurement, contentOffset, contentSize } }) => {
          if (layoutMeasurement.height + contentOffset.y >= contentSize.height - PREFETCH_DISTANCE) loadMore();
        }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={RENK.metin} colors={[RENK.metin]} />}
      >
        <View style={styles.header}>
          <LiveDayPicker value={day} today={today} daysWithPosts={days.data ?? EMPTY_DAYS} onChange={pickDay} />
        </View>
        {posts.length > 0 ? (
          <LiveMasonry posts={posts} me={me.data ?? null} horizontalPadding={SIDE} />
        ) : data === null && loading ? (
          <ActivityIndicator style={styles.spinner} color={RENK.ikincil} />
        ) : failed ? (
          <View style={styles.empty}>
            <StatusMessage testID="live-feed-error" title="Paylaşımlar şu an gelmedi" body="İnternetine bir bakıp tekrar dener misin?" actionLabel="Tekrar dene" onAction={reloadAll} />
          </View>
        ) : (
          <View style={styles.empty}>
            <EmptyDay day={day} today={today} onShare={openShare} />
          </View>
        )}
        {loadingMore ? <ActivityIndicator style={styles.footer} color={RENK.ikincil} /> : null}
      </ScrollView>
    </>
  );
}

const EMPTY_DAYS: ReadonlySet<string> = new Set();

function EmptyDay({ day, today, onShare }: { day: string; today: string; onShare: () => void }) {
  if (day === today) {
    return (
      <StatusMessage
        testID="live-feed-empty"
        icon="camera"
        title="Bugünün ilk anını sen paylaş"
        body="Bir fotoğraf ve birkaç kelime yeter."
        actionLabel="Anlık paylaş"
        onAction={onShare}
      />
    );
  }
  const label = day === previousDay(today) ? 'Dün' : formatDayMonth(day);
  return <StatusMessage testID="live-feed-empty" icon="calendar" title={`${label} · paylaşım yok`} body="O gün kimse paylaşmamış. Başka bir güne bakabilirsin." />;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: SIDE, paddingBottom: BOTTOM_BAR_SPACE, flexGrow: 1 },
  header: { gap: 12, marginBottom: 14 },
  empty: { flex: 1, justifyContent: 'center', paddingBottom: 40 },
  spinner: { marginTop: 40 },
  footer: { marginVertical: 16 },
});
