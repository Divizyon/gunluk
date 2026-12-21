import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import AvatarEditor from '../avatar/AvatarEditor';
import { RENK } from '../giris/tema';
import { initialsOf } from '../lib/person-name';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { useMembership } from '../oturum/membership';
import { useOturum } from '../oturum/OturumSaglayici';
import PeriodSummaryLink from '../summary/PeriodSummaryLink';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import Avatar from '../ui/Avatar';
import { CARD_SHADOW } from '../ui/card-shadow';
import GlassButton from '../ui/glass/GlassButton';
import Icon from '../ui/Icon';
import ScreenTopBar from '../ui/ScreenTopBar';
import StackScene from '../ui/StackScene';
import AttendanceChart from './AttendanceChart';
import { fetchAttendanceMonths } from './attendance-chart-query';
import { AchievementsCard, RequestsCard } from './ProfileCards';
import { fetchProfile } from './profile-query';
import ProgramRing from './ProgramRing';
import SettingsSheet from './SettingsSheet';
import { squadColorOf } from './squad-colors';

const RING = 112;
const RING_STROKE = 6;
const AVATAR = RING - 2 * (RING_STROKE + 3);

/**
 * PROFİL (10 · GNL-4.7-T1, revize 20 Aralık): sekmelerin üstünde açılır, ana ekranların sağ üstündeki profil resminden
 * girilir. Squad renginde kapak, avatar çevresinde program günü halkası, ad ve "squad · rol"; Kayıt / Program günü / Talep
 * sayıları, etkinlik kutuları ve son 6 ayın katılım grafiği; Talep ve Geri Bildirimler, Kazanımlar, Kazanım özeti kartları.
 * Ayarlar (e-posta, çıkış) sağ üstteki düğmeyle alttan açılır. Seri rozeti karara bağlanana dek yok.
 */
export default function ProfileScreen() {
  const { kullanici, cikisYap } = useOturum();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const membership = useMembership();

  const { data: info, reload: reloadProfile, refreshing, refresh } = useAsyncData(fetchProfile);
  const { data: months, reload: reloadMonths } = useAsyncData(fetchAttendanceMonths);
  useReloadOnFocus(reloadProfile);
  useReloadOnFocus(reloadMonths);

  const displayName = info?.fullName ?? kullanici?.email ?? '';
  const subtitle = [info?.squadName, info?.roleName].filter(Boolean).join(' · ');
  const color = squadColorOf(info?.squadKey ?? null, info?.squadName ?? null);
  // Hiç katılım alınan etkinliği olmayan kişide (toplam 0) etkinlik kutuları ve grafik gizlenir (Tech Lead, #150).
  const attendance = info?.attendance && info.attendance.totalEvents > 0 ? info.attendance : null;
  const showChart = attendance !== null && months !== null && months.some((month) => month.events > 0);

  return (
    <StackScene>
      <ScreenTopBar
        title="Profil"
        right={
          <GlassButton
            testID="settings-button"
            variant="clear"
            height={44}
            accessibilityLabel="Ayarlar"
            onPress={() => setSettingsOpen(true)}
            icon={<Icon name="settings" color={RENK.metin} size={20} />}
            style={styles.settings}
          />
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={RENK.metin} colors={[RENK.metin]} />}
      >
        <View style={styles.header}>
          <View testID="profile-cover" style={[styles.cover, { backgroundColor: color.cover }]} />
          <View style={styles.ringSlot}>
            <ProgramRing
              size={RING}
              stroke={RING_STROKE}
              recordedDays={info?.recordedDayCount ?? null}
              programDays={info?.programDayCount ?? null}
              color={color.coverDark}
            >
              {info ? (
                <AvatarEditor
                  initials={initialsOf(info.name, info.surname)}
                  uri={info.avatarUri}
                  path={info.avatarPath}
                  userId={info.userId}
                  size={AVATAR}
                  readOnly={membership !== 'active'}
                  onChanged={reloadProfile}
                />
              ) : (
                <Avatar initials="?" size={AVATAR} own />
              )}
            </ProgramRing>
          </View>
          <Text testID="profile-name" style={styles.name} numberOfLines={2}>
            {displayName}
          </Text>
          {subtitle ? (
            <Text testID="profile-subtitle" style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.counts} accessibilityLabel="Sayılar">
          <CountBox
            value={info?.entryCount ?? null}
            label="Kayıt"
          />
          <CountBox
            value={
              info?.recordedDayCount != null && info.programDayCount != null
                ? `${info.recordedDayCount}/${info.programDayCount}`
                : null
            }
            label="Program günü"
          />
          <CountBox value={info?.requestCount ?? null} label="Talep" />
        </View>

        {attendance ? (
          <View style={styles.counts} accessibilityLabel="Etkinlikler">
            <CountBox value={`${attendance.totalAttended}/${attendance.totalEvents}`} label="Etkinlik" />
            {attendance.sprintAttended !== null && attendance.sprintEvents !== null ? (
              <CountBox value={`${attendance.sprintAttended}/${attendance.sprintEvents}`} label="Bu sprint" />
            ) : null}
          </View>
        ) : null}
        {showChart ? <AttendanceChart months={months} /> : null}

        <RequestsCard />
        <AchievementsCard />
        {/* 03 · GNL-9.1-T2: Kazanım özetine giriş (tasarım GNL-9/10-T0). */}
        <PeriodSummaryLink />
      </ScrollView>

      <SettingsSheet
        visible={settingsOpen}
        email={kullanici?.email ?? ''}
        onClose={() => setSettingsOpen(false)}
        onSignOut={() => {
          setSettingsOpen(false);
          void cikisYap();
        }}
      />
    </StackScene>
  );
}

/** Üç eşit kutudan biri ("5 Kayıt", "3/13 Program günü"). Sayı okunamadıysa ya da henüz gelmediyse "–" görünür. */
function CountBox({ value, label }: { value: number | string | null; label: string }) {
  return (
    <View style={styles.box} accessible accessibilityLabel={value === null ? `${label} okunamadı` : `${label} ${value}`}>
      <Text style={styles.boxValue}>{value ?? '–'}</Text>
      <Text style={styles.boxLabel}>{label}</Text>
    </View>
  );
}

const COVER_HEIGHT = 104;

const styles = StyleSheet.create({
  settings: { width: 44 },
  content: { padding: 16, paddingBottom: 40, gap: 16 },
  header: { alignItems: 'center', gap: 4 },
  cover: { alignSelf: 'stretch', height: COVER_HEIGHT, borderRadius: 24 },
  ringSlot: { marginTop: -RING / 2, borderRadius: RING / 2, backgroundColor: RENK.zemin },
  name: { marginTop: 8, textAlign: 'center', fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, color: RENK.pasifIkon },
  subtitle: { textAlign: 'center', fontFamily: FONT.regular, fontSize: 15, lineHeight: 19, color: RENK.ikincil },
  counts: { flexDirection: 'row', gap: 10 },
  box: { flex: 1, minHeight: 76, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 8, borderRadius: 18, backgroundColor: RENK.yuzey, ...CARD_SHADOW },
  boxValue: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, color: RENK.metin },
  boxLabel: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 17, color: RENK.pasifIkon },
});
