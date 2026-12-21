import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BlurView } from 'expo-blur';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { istanbulTimeOf } from '../lib/istanbul-time';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { useMembership } from '../oturum/membership';
import { formatLongDate } from '../records/record-date';
import { kindGroupOf, type PickableKind } from '../records/record-types';
import { useToday } from '../records/use-today';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassSearchBar from '../ui/glass/GlassSearchBar';
import { useBlurTarget } from '../ui/glass/GlassTarget';
import GlassView from '../ui/glass/GlassView';
import { usePressScale } from '../ui/glass/use-press-scale';
import { BOTTOM_BAR_SPACE } from '../ui/glass/layout';
import Icon from '../ui/Icon';
import HeaderActions, { HEADER_BUTTON_SIZE } from '../ui/HeaderActions';
import ScreenHeader from '../ui/ScreenHeader';
import SkeletonCard from '../ui/SkeletonCard';
import StatusMessage from '../ui/StatusMessage';
import TabScene from '../ui/TabScene';

import CommunityFilterBar, { type CommunityFilter } from './CommunityFilterBar';
import FeedCard from './FeedCard';
import { MOCK_SQUAD_POSTS, mockSquadPosts } from './mock-squad-posts';
import { liveFeedEntries } from '../live/live-feed-entries';
import { loadLivePosts, onLivePostsChange } from '../live/live-store';
import { fetchProfile } from '../profile/profile-query';
import {
  fetchFeed,
  fetchMyTeams,
  MIN_SEARCH_LENGTH,
  teamIdOf,
  type FeedCursor,
  type FeedEntry,
  type FeedPage,
  type FeedScope,
} from './feed-query';

type KindFilter = PickableKind | 'all';

const NO_PAGE: FeedPage = { entries: [], nextCursor: null };

/** Yazma bittikten sonra aramanın gönderilmesi için beklenen süre (08 · GNL-4.3-T2, AC2). */
const SEARCH_DELAY_MS = 400;

/** Menüdeki "Tümü" sorguda süzgeç yok demektir. */
function kindParam(kind: KindFilter): PickableKind | null {
  return kind === 'all' ? null : kind;
}

/** Arama çubuğu açılıp kapanırken liste yaylanarak yer değiştirir (§6 ekran geçişine yakın). */
const SEARCH_LAYOUT = { duration: 380, update: { type: LayoutAnimation.Types.spring, springDamping: 0.82 } };

const EMPTY_MESSAGES: Record<'all' | 'team' | 'mine', { title: string; body: string }> = {
  all: { title: 'Hikâye burada başlıyor', body: 'İlk kaydı sen bırak; ortadaki + yeter.' },
  team: { title: 'Ekibinden henüz ses yok', body: 'Ekip arkadaşların yazdıkça burada görünecek.' },
  mine: { title: 'Hikâyen burada başlıyor', body: 'İlk kaydını bırak; ortadaki + yeter.' },
};

/**
 * AKIŞ: programdaki kayıtlar yeniden eskiye listelenir. "Kimin kayıtları", tür süzgeci ve arama sorguyu sunucuda
 * daraltır; üçü birlikte çalışır (34 · GNL-1.11-T1, 35 · GNL-1.11-T2, 08 · GNL-4.3-T2).
 * Tasarımdaki "Gün N", görsel küçük resimleri ve yorum sayısı için bu ekranda veri yok; eklenmedi.
 */
export default function FeedScreen() {
  // Anlık Akış artık alt menüde kendi sekmesinde (revizyon kararı); Topluluk tek sayfa. Eski `?tab=anlik` bağlantıları
  // (bildirim, paylaşım) Anlık Akış sekmesine yönlenir.
  const params = useLocalSearchParams<{ tab?: string }>();
  const reducedMotion = useReducedMotion();
  const openLive = useCallback(() => router.navigate('/live'), []);
  useEffect(() => {
    if (params.tab === 'anlik') router.navigate('/live');
  }, [params.tab]);

  const today = useToday();
  // 11 · GNL-5.1-T5: pasif katılımcı akışı görmez. Üyelik okunurken ya da pasifken sorgu atılmaz (başkasının kaydı
  // ne çekilir ne bir an görünür); asıl koruma veritabanındaki okuma kuralıdır.
  const membership = useMembership();
  const [chosenScope] = useState<FeedScope>('all');
  const [kind, setKind] = useState<KindFilter>('all');
  // Arama çubuğu açık mı; açılış ve bulanıklık hareketleri (hareketi azalt açıksa anında).
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchAnim] = useState(() => new Animated.Value(0));
  const [veilAnim] = useState(() => new Animated.Value(0));
  const [query, setQuery] = useState('');
  const searchEmpty = query.trim() === '';

  const openSearch = () => {
    if (!reducedMotion) LayoutAnimation.configureNext(SEARCH_LAYOUT);
    setSearchOpen(true);
    if (reducedMotion) {
      searchAnim.setValue(1);
      return;
    }
    searchAnim.setValue(0);
    Animated.spring(searchAnim, { toValue: 1, speed: 12, bounciness: 6, useNativeDriver: true }).start();
  };

  // Kapatınca arama da temizlenir: akış süzülmemiş hâline döner.
  const closeSearch = () => {
    const finish = () => {
      if (!reducedMotion) LayoutAnimation.configureNext(SEARCH_LAYOUT);
      setSearchOpen(false);
      setQuery('');
    };
    if (reducedMotion) {
      finish();
      return;
    }
    Animated.timing(searchAnim, { toValue: 0, duration: 160, useNativeDriver: true }).start(finish);
  };

  // Bulanıklık arama açık ve boşken görünür; yazmaya başlayınca yumuşakça kalkar.
  const veilVisible = searchOpen && searchEmpty;
  useEffect(() => {
    if (reducedMotion) {
      veilAnim.setValue(veilVisible ? 1 : 0);
      return;
    }
    Animated.timing(veilAnim, { toValue: veilVisible ? 1 : 0, duration: 280, useNativeDriver: true }).start();
  }, [veilVisible, reducedMotion, veilAnim]);

  const blurTarget = useBlurTarget();
  const androidBlur =
    Platform.OS === 'android'
      ? blurTarget
        ? ({ blurTarget, blurMethod: 'dimezisBlurViewSdk31Plus' } as const)
        : ({ blurMethod: 'none' } as const)
      : {};
  // 08 · GNL-4.3-T2: arama sunucuda yapılır. Yazma bitince (SEARCH_DELAY_MS) ve en az 2 karakterle istek gider;
  // her harfte ayrı istek gitmez. Tek harfte ya da alan temizlenince tüm liste hemen geri gelir (AC2, AC6).
  const [search, setSearch] = useState('');
  useEffect(() => {
    const term = query.trim();
    const next = term.length >= MIN_SEARCH_LENGTH ? term : '';
    const timer = setTimeout(() => setSearch(next), next === '' ? 0 : SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // Kişinin ekipleri: "Ekibim" seçenekleri bunlardan çıkar (GNL-5.2 AC2, AC3). Okunamazsa Ekibim gösterilmez;
  // Herkes ve Benim çalışmaya devam eder.
  const teamsData = useAsyncData(fetchMyTeams);
  useReloadOnFocus(teamsData.reload);
  const teams = useMemo(() => teamsData.data ?? [], [teamsData.data]);
  // Filtre çubuğu (task 16, Sueda'nın 20 Aralık kararı): tek seçim, üç kayıt türü. Seçilen tür sorguda grubuyla
  // süzülür (eski Anı ve Öğrenme kayıtları da gelir).
  const filter: CommunityFilter = kind;
  const applyFilter = useCallback((next: CommunityFilter) => setKind(next), []);

  // Seçili ekip artık kişinin ekipleri arasında değilse (ekipten ayrıldıysa) Herkes'e dönülür.
  const chosenTeamId = teamIdOf(chosenScope);
  const scope: FeedScope =
    chosenTeamId !== null && teamsData.data && !teams.some((team) => team.id === chosenTeamId) ? 'all' : chosenScope;

  // Sonuç hangi kapsamın olduğunu da taşır; kapsam değişince eski listesi yenisi gelene dek gösterilmez.
  const load = useCallback(
    async () => ({
      scope,
      search,
      kind,
      page: membership === 'active' ? await fetchFeed(scope, null, search, kindParam(kind)) : NO_PAGE,
      at: new Date().toISOString(),
    }),
    [scope, search, kind, membership],
  );
  const { data, failed, loading, refreshing, reload, refresh } = useAsyncData(load);
  useReloadOnFocus(reload);

  // İlk sayfadan sonra gelen 20'şerli sayfalar. İlk sayfa (data) her yenilenişte yeni nesne olur; `base` eşleşmeyince
  // eski ek sayfalar atılır, yani yenileme ve kapsam değişimi listeyi baştan kurar.
  const [more, setMore] = useState<{
    base: unknown;
    entries: FeedEntry[];
    cursor: FeedCursor | null;
    loading: boolean;
    failed: boolean;
  } | null>(null);
  const extra = more && more.base === data ? more : null;
  const nextCursor = extra ? extra.cursor : (data?.page.nextCursor ?? null);
  const loadingMore = extra?.loading ?? false;

  const loadMore = useCallback(() => {
    if (!data || data.scope !== scope || data.search !== search || data.kind !== kind || !nextCursor || loadingMore) return;
    const base = data;
    const known = extra?.entries ?? [];
    setMore({ base, entries: known, cursor: nextCursor, loading: true, failed: false });
    fetchFeed(scope, nextCursor, search, kindParam(kind)).then(
      (page) =>
        setMore((current) => {
          if (current?.base !== base) return current;
          // Aynı kayıt iki kez görünmesin (sayfalar arasında yeni kayıt gelmiş olabilir).
          const seen = new Set(current.entries.map((entry) => entry.id));
          const fresh = page.entries.filter((entry) => !seen.has(entry.id));
          return { base, entries: [...current.entries, ...fresh], cursor: page.nextCursor, loading: false, failed: false };
        }),
      (error: unknown) => {
        console.error('Akışın devamı yüklenemedi', error);
        setMore((current) => (current?.base === base ? { ...current, loading: false, failed: true } : current));
      },
    );
  }, [data, scope, search, kind, nextCursor, loadingMore, extra]);

  const visible = useMemo(() => {
    if (!data || data.scope !== scope || data.search !== search || data.kind !== kind) return null;
    return [...data.page.entries, ...(extra?.entries ?? [])];
  }, [data, scope, search, kind, extra]);

  // Anlık Akış paylaşımları ve yazarı (kendisi): aynı kaynaktan okunur, Anlık Akış'ta paylaşılınca burada da belirir.
  const livePosts = useAsyncData(loadLivePosts);
  const reloadLive = livePosts.reload;
  useReloadOnFocus(reloadLive);
  useEffect(() => onLivePostsChange(reloadLive), [reloadLive]);
  const me = useAsyncData(fetchProfile);

  // Örnek squad gönderileri (yerel tasarım çalışması) gerçek kayıtlarla zamana göre karışır.
  const [mockNow] = useState(() => Date.now());
  const viewerId = data?.page.entries[0]?.viewerId ?? '';
  const merged = useMemo(() => {
    if (visible === null) return null;
    const mocks =
      MOCK_SQUAD_POSTS && search === '' && scope === 'all'
        ? mockSquadPosts(viewerId, mockNow).filter((entry) => kind === 'all' || kindGroupOf(entry.kind) === kind)
        : [];
    // Anlık Akış paylaşımları (task 19): tür ve arama süzgecine girmedikleri için yalnız süzgeçsiz listede görünür.
    const lives = search === '' && kind === 'all' ? liveFeedEntries(livePosts.data ?? [], me.data) : [];
    return [...visible, ...mocks, ...lives].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  }, [visible, search, scope, kind, viewerId, mockNow, livePosts.data, me.data]);
  const shown = merged;

  const emptyKey = teamIdOf(scope) !== null ? 'team' : scope === 'mine' ? 'mine' : 'all';

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={refresh}
      tintColor={RENK.metin}
      colors={[RENK.metin]}
    />
  );

  if (membership === 'passive') {
    return (
      <TabScene>
        <SafeAreaView style={styles.screen} edges={['top']}>
          <View style={styles.header}>
            <ScreenHeader title="Divizyon Günlüğü" subtitle={formatLongDate(today)} subtitleTestID="feed-date" right={<HeaderActions />} />
          </View>
          <View style={styles.centered}>
            <StatusMessage
              testID="feed-passive"
              title="Topluluk, program sürerken açık"
              body="Kendi kayıtların Bugün'de seni bekliyor."
              actionLabel="Bugün'e git"
              onAction={() => router.replace('/')}
            />
          </View>
        </SafeAreaView>
      </TabScene>
    );
  }

  return (
    <TabScene>
      <SafeAreaView style={styles.screen} edges={['top']}>
        <View style={styles.header}>
          {/* Başlık satırı hep görünür: başlık, arama, tek süzgeç düğmesi, zil ve profil. Aramaya basınca altında arama çubuğu
              yana doğru açılır, gönderiler hafifçe bulanıklaşır; yazınca bulanıklık kalkar, sonuçlar alt alta görünür. */}
          <ScreenHeader
            title="Topluluk"
            right={
              <View style={styles.actions}>
                <RoundGlassButton
                  testID="feed-search-toggle"
                  accessibilityLabel={searchOpen ? 'Aramayı kapat' : 'Toplulukta ara'}
                  icon={searchOpen ? 'close' : 'search'}
                  onPress={searchOpen ? closeSearch : openSearch}
                />
                <HeaderActions />
              </View>
            }
          />
          {searchOpen ? (
            <Animated.View
              style={{
                opacity: searchAnim,
                transformOrigin: 'right',
                transform: [{ scaleX: searchAnim.interpolate({ inputRange: [0, 1], outputRange: [0.12, 1] }) }],
              }}
            >
              <View style={styles.searchRow}>
                <GlassSearchBar testID="feed-search" value={query} onChangeText={setQuery} placeholder="Toplulukta ara" autoFocus />
              </View>
            </Animated.View>
          ) : null}
        </View>

        <View style={styles.body}>
          {/* Filtreler (task 16). Liste/ızgara seçimi kaldırıldı (Sueda'nın 20 Aralık kararı): Topluluk yalnız liste. */}
          <View style={styles.filterRow}>
            <View style={styles.filterScroll}>
              <CommunityFilterBar value={filter} onChange={applyFilter} />
              {/* Sağ kenarda yumuşak solma: sığmayan çip kesik görünmez, kaydırılabildiği anlaşılır. */}
              <EdgeFade />
            </View>
          </View>
          {visible === null && !loading && failed ? (
            <View style={styles.centered}>
              <StatusMessage
                testID="feed-error"
                title="Paylaşımlar şu an gelmedi"
                body="İnternetine bir bakıp tekrar dener misin?"
                actionLabel="Tekrar dene"
                onAction={reload}
                icon="wifi-off"
              />
            </View>
          ) : shown === null || membership === 'loading' ? (
            <View testID="feed-loading" style={styles.list}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : (
            <FlatList
              testID="feed-list"
              data={shown}
              keyExtractor={(entry) => entry.id}
              renderItem={({ item }) => <FeedCard entry={item} today={today} onOpenLive={openLive} />}
              ItemSeparatorComponent={Separator}
              ListHeaderComponent={
                <>
                {failed ? (
                  <GlassView variant="flat" radius={18} style={styles.stale}>
                    <View accessibilityRole="alert" style={styles.staleRow}>
                      <Icon name="wifi-off" color={RENK.pasifIkon} size={20} />
                      <Text style={styles.staleText}>
                        Bağlantı yok.
                        {data ? ` Topluluk en son ${istanbulTimeOf(data.at)}'de güncellendi,` : ''} Aşağı çekip tekrar dene.
                      </Text>
                    </View>
                  </GlassView>
                ) : null}
                </>
              }
              ListEmptyComponent={
                filter !== 'all' && search === '' ? (
                  <StatusMessage
                    testID="feed-empty"
                    title="Bu türde henüz paylaşım yok"
                    body="Filtreyi kaldırıp bütün paylaşımlara bakabilirsin."
                    actionLabel="Tüm paylaşımları göster"
                    onAction={() => applyFilter('all')}
                  />
                ) : search !== '' ? (
                  // AC5 (GNL-4.3)
                  <StatusMessage testID="feed-empty" title="Bunu bulamadık" body="Başka bir kelimeyle dener misin?" />
                ) : kind !== 'all' ? (
                  // AC3 (GNL-1.11)
                  <StatusMessage testID="feed-empty" title="Bu türde kayıt yok" body="Başka bir tür seçip tekrar dene." />
                ) : (
                  <StatusMessage testID="feed-empty" title={EMPTY_MESSAGES[emptyKey].title} body={EMPTY_MESSAGES[emptyKey].body} />
                )
              }
              onEndReached={loadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                loadingMore ? (
                  <View testID="feed-loading-more" style={styles.footer}>
                    <ActivityIndicator color={RENK.metin} />
                  </View>
                ) : extra?.failed ? (
                  <Pressable testID="feed-more-retry" onPress={loadMore} accessibilityRole="button" style={styles.footer}>
                    <Text style={styles.staleText}>Devamı gelmedi; dokunup tekrar dene.</Text>
                  </Pressable>
                ) : undefined
              }
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              refreshControl={refreshControl}
            />
          )}
          {/* Arama açık ve boşken gönderiler hafifçe bulanık: arama onların üstünde durur. Dokununca arama kapanır. */}
          {searchOpen ? (
            <Animated.View
              pointerEvents={searchEmpty ? 'auto' : 'none'}
              style={[StyleSheet.absoluteFill, { opacity: veilAnim }]}
            >
              <BlurView intensity={5} tint="light" style={StyleSheet.absoluteFill} {...androidBlur} />
              <Pressable
                onPress={closeSearch}
                accessibilityRole="button"
                accessibilityLabel="Aramayı kapat"
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          ) : null}
        </View>
      </SafeAreaView>
    </TabScene>
  );
}

/** 48 px yuvarlak berrak cam düğme (süzgeç düğmeleriyle aynı ölçü); basınca küçülüp yaylanarak döner. */
function RoundGlassButton({
  icon,
  accessibilityLabel,
  onPress,
  testID,
  badge = 0,
}: {
  icon: 'search' | 'close' | 'filter';
  accessibilityLabel: string;
  onPress: () => void;
  testID?: string;
  /** Açık süzgeç sayısı: 0'dan büyükse düğmenin köşesinde turuncu sayı. */
  badge?: number;
}) {
  const { scale, pressIn, pressOut } = usePressScale();
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        testID={testID}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <GlassView variant="clear" radius={HEADER_BUTTON_SIZE / 2} style={styles.round}>
          <Icon name={icon} color={RENK.metin} size={20} />
        </GlassView>
        {badge > 0 ? (
          <View style={styles.badge} pointerEvents="none">
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}



function Separator() {
  return <View style={styles.separator} />;
}

// Ölçüler tasarımdan: liste ekranı kenarı 16, bölümler arası 16, kartlar arası 12.
/**
 * Filtre satırının sağ kenarındaki solma. Zemin rengine (ekranın sağ üstündeki amber ışığın bu hizadaki tonu) doğru
 * saydamdan dolguya geçer; dokunmayı engellemez.
 */
function EdgeFade() {
  return (
    <Svg style={styles.edgeFade} pointerEvents="none">
      <Defs>
        <LinearGradient id="filter-edge-fade" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={EDGE_FADE_COLOR} stopOpacity="0" />
          <Stop offset="1" stopColor={EDGE_FADE_COLOR} stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#filter-edge-fade)" />
    </Svg>
  );
}

/** Filtre satırının arkasındaki zemin (kâğıt). */
const EDGE_FADE_COLOR = RENK.paper;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, gap: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  // Zil ve profille aynı ölçü (HeaderActions).
  round: { width: HEADER_BUTTON_SIZE, height: HEADER_BUTTON_SIZE, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: RENK.turuncuKoyu,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: FONT.bold, fontSize: 10, lineHeight: 12, color: '#FFFFFF' },
  searchRow: { flexDirection: 'row' },
  body: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagHit: { minHeight: 44, justifyContent: 'center' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8 },
  tagText: { fontFamily: FONT.bold, fontSize: 13, lineHeight: 18, color: RENK.metin },
  pressed: { opacity: 0.7 },
  list: { paddingHorizontal: 16, gap: 12 },
  filterRow: { flexDirection: 'row', alignItems: 'center', paddingRight: 16, marginBottom: 12 },
  filterScroll: { flex: 1, flexDirection: 'row', marginRight: 8 },
  edgeFade: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 28 },
  listContent: { paddingHorizontal: 16, paddingBottom: BOTTOM_BAR_SPACE, flexGrow: 1 },
  separator: { height: 12 },
  footer: { minHeight: 56, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  centered: { flex: 1, justifyContent: 'center' },
  stale: { marginBottom: 12 },
  staleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  staleText: { flex: 1, fontFamily: FONT.semibold, fontSize: 15, lineHeight: 19, color: RENK.metin },
});
