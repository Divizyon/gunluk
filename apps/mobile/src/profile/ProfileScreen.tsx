import { router } from 'expo-router';
import { useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import CikisOnayi from '../giris/CikisOnayi';
import { RENK } from '../giris/tema';
import { squadIdentity } from '../feed/squad-identity';
import { initialsOf } from '../lib/person-name';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { useOturum } from '../oturum/OturumSaglayici';
import { FONT } from '../theme/fonts';
import Avatar from '../ui/Avatar';
import AvatarEditor from '../avatar/AvatarEditor';
import { useMembership } from '../oturum/membership';
import { BOTTOM_BAR_SPACE } from '../ui/glass/layout';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import TabScene from '../ui/TabScene';
import { fetchProfile } from './profile-query';
import { fetchStreak } from './streak-query';
import SettingsSheet from './SettingsSheet';
import ProfileCover from './ProfileCover';
import StreakBadge from './StreakBadge';
import MonthlyActivityChart from './MonthlyActivityChart';
import PeriodSummaryLink from '../summary/PeriodSummaryLink';
import RequestsLink from './RequestsLink';
import GainsLink from '../gains/GainsLink';
import Text from '../ui/AppText';

const AVATAR_SIZE = 104;
const RING_SIZE = AVATAR_SIZE + 18;
const BAR_HEIGHT = 56;
// Kapak, avatar halkasının ortasına kadar iner: kart iç boşluğu + üst satır − bindirme + halkanın yarısı.
const COVER_HEIGHT = 8 + 56 - 30 + RING_SIZE / 2;
const FALLBACK_SQUAD = { color: RENK.turuncuKoyu, soft: RENK.yumusak };

/**
 * PROFİL (yerel tasarım çalışması; referans: kapaklı profil kartı, ortada ilerleme halkalı avatar, gömülü sayı kutusu).
 * Üstte tek cam kart: squad rengi yukarıdan aşağı söner (sayılara doğru); sol üstte seri, sağ üstte Ayarlar;
 * ortada avatar ve çevresinde Program günü ilerleme halkası; ad, squad · rol, mentor · iterasyon; üç sayı.
 * Altında son 6 ayın katılım grafiği, etkinlik katılımı ve Kazanım özeti.
 * Aşağı kaydırınca kart "tık" diye yukarı oturur; üstte küçük avatar, ad ve Ayarlar'lı ince cam bar kalır.
 */
export default function ProfileScreen() {
  const { kullanici, cikisYap } = useOturum();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);
  const [scrollY] = useState(() => new Animated.Value(0));
  // Bar görünmezken altındaki kapak düğmelerine dokunuşu engellemesin: yalnız kart katlanınca dokunulabilir.
  const [barActive, setBarActive] = useState(false);
  const membership = useMembership();
  const insets = useSafeAreaInsets();

  const { data: info, reload: reloadProfile } = useAsyncData(fetchProfile);
  const { data: activity, reload: reloadActivity } = useAsyncData(fetchStreak);
  useReloadOnFocus(reloadProfile);
  useReloadOnFocus(reloadActivity);

  const squad = squadIdentity(info?.squadName ?? null) ?? FALLBACK_SQUAD;
  const displayName = info?.fullName ?? kullanici?.email ?? '';
  const initials = info ? initialsOf(info.name, info.surname) : '?';
  const attendance = info?.attendance && info.attendance.totalEvents > 0 ? info.attendance : null;
  const dayProgress =
    info?.recordedDayCount != null && info.programDayCount
      ? Math.max(0, Math.min(1, info.recordedDayCount / info.programDayCount))
      : 0;

  // Kart kaydırılınca bar belirir; kaydırma bu noktaya "tık" diye oturur (kartın altı barın hemen altına gelir).
  const topOffset = insets.top + 8;
  const collapseAt = Math.max(0, cardHeight - BAR_HEIGHT - 12);
  const barOpacity = scrollY.interpolate({
    inputRange: [Math.max(0, collapseAt - 80), Math.max(1, collapseAt - 10)],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const ringR = (RING_SIZE - 6) / 2;
  const ringLength = 2 * Math.PI * ringR;

  const openSettings = () => setSettingsOpen(true);

  return (
    <TabScene>
      <View style={styles.screen}>
        <Animated.ScrollView
          contentContainerStyle={[styles.content, { paddingTop: topOffset }]}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: true,
            listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
              const active = cardHeight > 0 && e.nativeEvent.contentOffset.y > collapseAt - 30;
              if (active !== barActive) setBarActive(active);
            },
          })}
          scrollEventThrottle={16}
          snapToOffsets={cardHeight ? [0, collapseAt] : undefined}
          snapToEnd={false}
          decelerationRate="fast"
        >
          {/* Profil kartı. */}
          <View onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}>
            <GlassView variant="clear" radius={28} style={styles.card}>
              {/* Kapak: squad'ın açık tonunda düz; avatar alt kenarına oturur (gradyan yok, 20 Aralık). */}
              <ProfileCover soft={squad.soft} height={COVER_HEIGHT} />
              <View style={styles.coverRow}>
                {/* Seriye dokununca lider tablosu seri ölçütüyle açılır (tasarım sistemi kararı, 20 Aralık). */}
                <Pressable
                  testID="profile-streak"
                  onPress={() => router.push('/leaderboard?metric=streak')}
                  accessibilityRole="button"
                  accessibilityHint="Seri lider tablosunu açar"
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <StreakBadge streak={activity} />
                </Pressable>
                <SettingsButton onPress={openSettings} />
              </View>

              <View style={styles.identity}>
                {/* Avatar ve çevresinde Program günü ilerleme halkası (squad rengi, uçları yuvarlak). */}
                <View
                  style={styles.ringWrap}
                  accessibilityLabel={
                    info?.programDayCount
                      ? `Program günü ${info.recordedDayCount ?? 0} / ${info.programDayCount}`
                      : undefined
                  }
                >
                  <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFill}>
                    <Circle cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={ringR} fill="#FFFFFF" stroke="rgba(33,33,33,0.07)" strokeWidth={4} />
                    <Circle
                      cx={RING_SIZE / 2}
                      cy={RING_SIZE / 2}
                      r={ringR}
                      fill="none"
                      stroke={squad.color}
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeDasharray={`${ringLength} ${ringLength}`}
                      strokeDashoffset={ringLength * (1 - dayProgress)}
                      transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                    />
                  </Svg>
                  {info ? (
                    <AvatarEditor
                      initials={initials}
                      uri={info.avatarUri}
                      path={info.avatarPath}
                      userId={info.userId}
                      size={AVATAR_SIZE}
                      readOnly={membership !== 'active'}
                      onChanged={reloadProfile}
                    />
                  ) : (
                    <Avatar initials="?" size={AVATAR_SIZE} own />
                  )}
                </View>

                <Text testID="profile-name" style={styles.name} numberOfLines={2}>
                  {displayName}
                </Text>
                <Text style={styles.line} numberOfLines={1}>
                  {info?.squadName ? <Text style={[styles.lineStrong, { color: squad.color }]}>{info.squadName}</Text> : null}
                  {info?.squadName && info?.roleName ? '  ·  ' : ''}
                  {info?.roleName ?? ''}
                </Text>
                {info?.mentorName || info?.programName ? (
                  <Text style={styles.line} numberOfLines={2}>
                    {[info.mentorName ? `Mentor: ${info.mentorName}` : null, info.programName].filter(Boolean).join('  ·  ')}
                  </Text>
                ) : null}
              </View>

              {/* Gömülü sayı kutusu: üç sütun. */}
              <View style={styles.stats} accessibilityLabel="Sayılar">
                <Stat value={info?.entryCount ?? null} label="Kayıt" />
                <View style={styles.statDivider} />
                <Stat
                  value={
                    info?.recordedDayCount != null && info.programDayCount != null
                      ? `${info.recordedDayCount}/${info.programDayCount}`
                      : null
                  }
                  label="Program günü"
                />
                <View style={styles.statDivider} />
                <Stat value={info?.requestCount ?? null} label="Talep" />
              </View>
            </GlassView>
          </View>

          {/* Etkinlik katılımı (09 · GNL-4.6-T1): toplam 0 ise gösterilmez; bu sprintte değilse sprint kutusu yok. */}
          {attendance ? (
            <View style={styles.tiles}>
              <GlassView variant="flat" radius={22} style={styles.tile}>
                <Text style={styles.tileLabel}>Etkinliğe katıldın</Text>
                <Text style={styles.tileValue}>{`${attendance.totalAttended}/${attendance.totalEvents}`}</Text>
              </GlassView>
              {attendance.sprintAttended != null && attendance.sprintEvents != null ? (
                <GlassView variant="flat" radius={22} style={styles.tile}>
                  <Text style={styles.tileLabel}>Bu sprint</Text>
                  <Text style={styles.tileValue}>{`${attendance.sprintAttended}/${attendance.sprintEvents}`}</Text>
                </GlassView>
              ) : null}
            </View>
          ) : null}

          {/* Son 6 ayın katılımı; hemen altında Kazanım özeti. */}
          <MonthlyActivityChart months={activity?.months ?? null} color={squad.color} soft={squad.soft} />

          {/* Revizyon task 20: talepler Profil'den açılır. */}
          <RequestsLink accent={squad} />

          {/* Revizyon task 22: bütün kazanımlar. */}
          <GainsLink />


          {/* 03 · GNL-9.1-T2: Kazanım özetine giriş. */}
          <PeriodSummaryLink accent={squad} />
        </Animated.ScrollView>

        {/* Kaydırınca üstte kalan ince cam bar. */}
        <Animated.View
          pointerEvents={barActive ? 'box-none' : 'none'}
          accessibilityElementsHidden={!barActive}
          importantForAccessibility={barActive ? 'auto' : 'no-hide-descendants'}
          style={[styles.barWrap, { top: topOffset, opacity: barOpacity }]}
        >
          <GlassView variant="clear" radius={BAR_HEIGHT / 2} style={styles.bar}>
            <Avatar initials={initials} size={38} own uri={info?.avatarUri ?? null} />
            <View style={styles.barText}>
              <Text style={styles.barName} numberOfLines={1}>
                {displayName}
              </Text>
              {info?.squadName ? (
                <Text style={[styles.barSub, { color: squad.color }]} numberOfLines={1}>
                  {info.squadName}
                </Text>
              ) : null}
            </View>
            <StreakBadge streak={activity} />
            <SettingsButton onPress={openSettings} small />
          </GlassView>
        </Animated.View>

        <SettingsSheet
          visible={settingsOpen}
          email={kullanici?.email ?? null}
          onClose={() => setSettingsOpen(false)}
          onSignOut={() => {
            setSettingsOpen(false);
            setSignOutOpen(true);
          }}
        />
        <CikisOnayi
          gorunur={signOutOpen}
          onVazgec={() => setSignOutOpen(false)}
          onOnayla={() => {
            setSignOutOpen(false);
            void cikisYap();
          }}
        />
      </View>
    </TabScene>
  );
}

function SettingsButton({ onPress, small }: { onPress: () => void; small?: boolean }) {
  const size = small ? 40 : 44;
  return (
    <Pressable
      testID={small ? 'profile-settings-bar' : 'profile-settings'}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Ayarlar"
      hitSlop={small ? 4 : 0}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <GlassView variant="clear" radius={size / 2} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="settings" color={RENK.metin} size={small ? 18 : 20} />
      </GlassView>
    </Pressable>
  );
}

function Stat({ value, label }: { value: number | string | null; label: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label} ${value ?? 'yükleniyor'}`}>
      <Text style={styles.statValue}>{value ?? '–'}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: BOTTOM_BAR_SPACE, gap: 16 },
  card: { padding: 8, paddingBottom: 10, overflow: 'hidden' },
  coverRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 6 },
  pressed: { opacity: 0.7 },
  identity: { alignItems: 'center', gap: 4, marginTop: -30, paddingHorizontal: 12, paddingBottom: 14 },
  ringWrap: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  name: { fontFamily: FONT.bold, fontSize: 26, lineHeight: 32, letterSpacing: -0.4, color: RENK.metin, textAlign: 'center' },
  line: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: RENK.ikincil, textAlign: 'center' },
  lineStrong: { fontFamily: FONT.semibold },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 25, color: RENK.metin },
  statLabel: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  statDivider: { width: 1, height: 30, backgroundColor: 'rgba(33,33,33,0.08)' },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, paddingVertical: 14, paddingHorizontal: 16, gap: 4 },
  tileLabel: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  tileValue: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 25, color: RENK.metin },
  barWrap: { position: 'absolute', left: 16, right: 16 },
  bar: { height: BAR_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 9, paddingRight: 8 },
  barText: { flex: 1, minWidth: 0 },
  barName: { fontFamily: FONT.bold, fontSize: 15, lineHeight: 19, color: RENK.metin },
  barSub: { fontFamily: FONT.semibold, fontSize: 12, lineHeight: 16 },
});
