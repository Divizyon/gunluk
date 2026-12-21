import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { squadIdentity } from '../feed/squad-identity';
import { RENK } from '../giris/tema';
import { initialsOf } from '../lib/person-name';
import { useAsyncData } from '../lib/use-async-data';
import { fetchProfile } from '../profile/profile-query';
import { Flame } from '../profile/StreakBadge';
import { fetchStreak } from '../profile/streak-query';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import Avatar from '../ui/Avatar';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import StackScene from '../ui/StackScene';
import { metricUnit, rankedLeaderboard, type LeaderboardMetric, type RankedPerson } from './mock-leaderboard';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const FALLBACK = { color: RENK.turuncuKoyu, soft: RENK.yumusak };
// Kürsü sırası soldan sağa: 2, 1, 3. Blok yükseklikleri sıraya göre.
const PODIUM_ORDER = [1, 0, 2];
const BLOCK_HEIGHT = [118, 88, 66];

/**
 * LİDER TABLOSU (yerel tasarım çalışması; referans: kürsülü sıralama). Profil'den açılır.
 * Üstte iki ölçüt: "En çok kayıt" ve "En uzun seri". Kürsüde ilk üç (1. turuncu camda), altında diğerleri;
 * oturumdaki kişi "Sen" diye ve açık turuncu zeminle ayrılır. Veriler örnektir (mock-leaderboard.ts).
 */
export default function LeaderboardScreen() {
  const params = useLocalSearchParams<{ metric?: string }>();
  const [metric, setMetric] = useState<LeaderboardMetric>(params.metric === 'streak' ? 'streak' : 'entries');
  const insets = useSafeAreaInsets();
  const { data: info } = useAsyncData(fetchProfile);
  const { data: activity } = useAsyncData(fetchStreak);

  const now = new Date();
  const ranked = rankedLeaderboard(
    {
      name: info?.fullName ?? 'Sen',
      initials: info ? initialsOf(info.name, info.surname) : '?',
      squadName: info?.squadName ?? '',
      entries: info?.entryCount ?? 0,
      streak: activity?.days ?? 0,
    },
    metric,
  );
  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  const me = ranked.find((person) => person.own);

  return (
    <StackScene>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: 8, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.topBar}>
          <Pressable
            testID="leaderboard-back"
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Geri"
            style={({ pressed }) => pressed && styles.pressed}
          >
            <GlassView variant="clear" radius={22} style={styles.round}>
              <Icon name="chevron-left" color={RENK.metin} size={20} />
            </GlassView>
          </Pressable>
          <View style={styles.titleBox}>
            <Text style={styles.title} accessibilityRole="header">
              Lider tablosu
            </Text>
            <Text style={styles.subtitle}>{`${MONTHS[now.getMonth()]} ${now.getFullYear()}`}</Text>
          </View>
          <View style={styles.round} />
        </View>

        {/* Ölçüt seçimi. */}
        <View style={styles.segment} accessibilityRole="tablist">
          <SegmentButton label="En çok kayıt" active={metric === 'entries'} onPress={() => setMetric('entries')} />
          <SegmentButton label="En uzun seri" active={metric === 'streak'} onPress={() => setMetric('streak')} />
        </View>

        {me ? (
          <Text style={styles.myRank}>
            {`Sen ${me.rank}. sıradasın · ${me.value} ${metricUnit(metric)}`}
          </Text>
        ) : null}

        {/* Kürsü: 2 · 1 · 3. */}
        <View style={styles.podium}>
          {PODIUM_ORDER.map((index) => {
            const person = podium[index];
            if (!person) return <View key={index} style={styles.podiumColumn} />;
            return <PodiumColumn key={person.id} person={person} place={index} metric={metric} />;
          })}
        </View>

        {/* Diğerleri. */}
        <GlassView variant="flat" radius={28} style={styles.list}>
          {rest.map((person, index) => (
            <Row key={person.id} person={person} metric={metric} last={index === rest.length - 1} />
          ))}
        </GlassView>

        <Text style={styles.note}>Örnek sıralama: gerçek veriler bağlanınca güncellenecek.</Text>
      </ScrollView>
    </StackScene>
  );
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.segmentItem, active && styles.segmentActive]}
    >
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

function ValuePill({ value, metric }: { value: number; metric: LeaderboardMetric }) {
  return (
    <View style={styles.valuePill}>
      {metric === 'streak' ? <Flame lit size={14} /> : null}
      <Text style={styles.valueText}>{`${value} ${metricUnit(metric)}`}</Text>
    </View>
  );
}

function PodiumColumn({ person, place, metric }: { person: RankedPerson; place: number; metric: LeaderboardMetric }) {
  const squad = squadIdentity(person.squadName) ?? FALLBACK;
  const first = place === 0;
  const avatarSize = first ? 72 : 58;
  return (
    <View
      style={styles.podiumColumn}
      accessible
      accessibilityLabel={`${person.rank}. ${person.own ? 'Sen' : person.name}, ${person.value} ${metricUnit(metric)}`}
    >
      {first ? <Icon name="star" color={RENK.turuncuKoyu} size={22} bold /> : null}
      <View style={[styles.podiumAvatar, { borderColor: squad.color, borderRadius: (avatarSize + 8) / 2 }]}>
        <Avatar initials={person.initials} size={avatarSize} own={person.own} />
      </View>
      <Text style={[styles.podiumName, person.own && styles.ownText]} numberOfLines={1}>
        {person.own ? 'Sen' : person.name}
      </Text>
      <ValuePill value={person.value} metric={metric} />
      <GlassView variant={first ? 'orange' : 'clear'} radius={18} style={[styles.block, { height: BLOCK_HEIGHT[place] }]}>
        <Text style={[styles.blockNumber, first && styles.blockNumberFirst]}>{person.rank}</Text>
      </GlassView>
    </View>
  );
}

function Row({ person, metric, last }: { person: RankedPerson; metric: LeaderboardMetric; last: boolean }) {
  const squad = squadIdentity(person.squadName) ?? FALLBACK;
  return (
    <View
      style={[styles.row, !last && styles.rowDivider, person.own && styles.rowOwn]}
      accessible
      accessibilityLabel={`${person.rank}. ${person.own ? 'Sen' : person.name}, ${person.squadName}, ${person.value} ${metricUnit(metric)}`}
    >
      <Text style={styles.rank}>{person.rank}</Text>
      <Avatar initials={person.initials} size={40} own={person.own} />
      <View style={styles.rowText}>
        <Text style={[styles.rowName, person.own && styles.ownText]} numberOfLines={1}>
          {person.own ? 'Sen' : person.name}
        </Text>
        <Text style={[styles.rowSquad, { color: squad.color }]} numberOfLines={1}>
          {person.squadName}
        </Text>
      </View>
      <View style={styles.rowValue}>
        {metric === 'streak' ? <Flame lit size={15} /> : null}
        <Text style={styles.rowValueText}>{person.value}</Text>
        <Text style={styles.rowUnit}>{metricUnit(metric)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  titleBox: { alignItems: 'center' },
  title: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 23, color: RENK.metin },
  subtitle: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 22, backgroundColor: 'rgba(237,239,244,0.9)' },
  segmentItem: { flex: 1, height: 38, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  segmentActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#1E2228',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  segmentText: { fontFamily: FONT.medium, fontSize: 14, color: RENK.ikincil },
  segmentTextActive: { fontFamily: FONT.semibold, color: RENK.metin },
  myRank: { fontFamily: FONT.medium, fontSize: 13, color: RENK.ikincil, textAlign: 'center', marginTop: -4 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 4 },
  podiumColumn: { flex: 1, alignItems: 'center', gap: 6 },
  podiumAvatar: { padding: 2, borderWidth: 2, backgroundColor: '#FFFFFF' },
  podiumName: { fontFamily: FONT.semibold, fontSize: 14, color: RENK.metin, maxWidth: '100%' },
  ownText: { color: RENK.turuncuKoyu },
  valuePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(33,33,33,0.06)',
    marginBottom: 4,
  },
  valueText: { fontFamily: FONT.semibold, fontSize: 12, color: RENK.metin },
  block: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  blockNumber: { fontFamily: FONT.bold, fontSize: 34, color: 'rgba(33,33,33,0.25)' },
  blockNumberFirst: { fontSize: 44, color: 'rgba(255,255,255,0.9)' },
  list: { paddingVertical: 6, paddingHorizontal: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 20 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(33,33,33,0.08)' },
  rowOwn: { backgroundColor: RENK.yumusak, borderBottomColor: 'transparent' },
  rank: { width: 22, fontFamily: FONT.bold, fontSize: 15, color: RENK.ikincil, textAlign: 'center' },
  rowText: { flex: 1, minWidth: 0 },
  rowName: { fontFamily: FONT.semibold, fontSize: 15, lineHeight: 20, color: RENK.metin },
  rowSquad: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16 },
  rowValue: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  rowValueText: { fontFamily: FONT.bold, fontSize: 17, color: RENK.metin },
  rowUnit: { fontFamily: FONT.medium, fontSize: 12, color: RENK.ikincil },
  note: { fontFamily: FONT.regular, fontSize: 12, color: RENK.ikincil, textAlign: 'center' },
});
