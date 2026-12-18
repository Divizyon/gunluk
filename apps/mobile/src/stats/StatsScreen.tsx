import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { KIND_STYLES } from '../records/EntryKindBadge';
import { kindLabel } from '../records/record-labels';
import { fetchStartedSprints, todayIstanbul } from '../summary/period-summary-query';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import { CARD_SHADOW } from '../ui/card-shadow';
import GlassButton from '../ui/glass/GlassButton';
import GlassMenu, { type GlassMenuOption } from '../ui/glass/GlassMenu';
import Icon from '../ui/Icon';
import ScreenTopBar from '../ui/ScreenTopBar';
import StackScene from '../ui/StackScene';
import StatusMessage from '../ui/StatusMessage';
import type { RecordKind } from '../records/record-types';
import { buildStatsPeriods, fetchStats, fetchWeeklyStats, type Stats } from './stats-query';
import type { KindRow } from './stats-periods';
import { compareLastWeeks, diffText, shortWeekLabel, type Week } from './weekly';

/**
 * 02 · GNL-10.1-T2 · İSTATİSTİKLERİM (tasarım: GNL-9/10-T0, Şamil). Profil'deki Kayıt ve Program günü sayılarından açılır.
 * Üstte dönem seçici (varsayılan bu hafta; bu sprint, geçmiş sprintler, programın tamamı). Altında iki sayı kartı
 * (Kayıt, X / Y Program günü), türlere göre çubuklar (her satırda sayı ve oran yazılı; renk tek başına bilgi taşımaz)
 * ve en çok kullanılan 5 etiket (etiket yoksa bölüm gizlenir). Dönemde kayıt yoksa bilgi mesajı ve "Günlük" düğmesi.
 * En altta "Son 4 hafta" grafiği ve "Geçen haftaya göre" cümlesi (04 · GNL-10.2-T2); dönem seçiciden bağımsızdır.
 */
export default function StatsScreen() {
  const [today] = useState(todayIstanbul);
  const sprints = useAsyncData(useCallback(() => fetchStartedSprints(today), [today]));
  const periods = useMemo(() => (sprints.data ? buildStatsPeriods(sprints.data, today) : null), [sprints.data, today]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const period = periods ? (periods.find((item) => item.key === selectedKey) ?? periods[0]) : null;

  const load = useCallback(async () => (period ? { key: period.key, stats: await fetchStats(period) } : null), [period]);
  const stats = useAsyncData(load);
  useReloadOnFocus(stats.reload);
  // 04 · GNL-10.2-T2: son 4 hafta dönemden bağımsız; okunamazsa kart gösterilmez, ekranın geri kalanı çalışır.
  const weekly = useAsyncData(fetchWeeklyStats);
  useReloadOnFocus(weekly.reload);
  const refreshAll = () => {
    stats.refresh();
    weekly.reload();
  };
  const current: Stats | null = stats.data && period && stats.data.key === period.key ? stats.data.stats : null;
  const empty = current !== null && current.entryCount === 0;

  const options: GlassMenuOption<string>[] = (periods ?? []).map((item) => ({ value: item.key, label: item.label }));
  const error = (onRetry: () => void) => (
    <StatusMessage
      testID="stats-error"
      title="İstatistiklerin yüklenemedi"
      body="Bağlantını kontrol edip tekrar dene."
      actionLabel="Tekrar dene"
      onAction={onRetry}
    />
  );
  const loading = <ActivityIndicator color={RENK.metin} accessibilityLabel="İstatistikler yükleniyor" style={styles.loading} />;

  return (
    <StackScene>
      <ScreenTopBar
        title="İstatistiklerim"
        right={
          empty ? (
            <GlassButton
              testID="stats-open-gunluk"
              label="Günlük"
              height={44}
              accessibilityLabel="Günlük'e git"
              icon={<Icon name="calendar" color={RENK.turuncuUstu} size={18} />}
              onPress={() => router.navigate('/')}
            />
          ) : undefined
        }
      />
      {sprints.data === null && sprints.failed ? (
        error(sprints.reload)
      ) : period === null ? (
        loading
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={stats.refreshing} onRefresh={refreshAll} tintColor={RENK.metin} colors={[RENK.metin]} />
          }
        >
          <GlassMenu
            testID="stats-period"
            menuTestID="stats-period-menu"
            variant="field"
            options={options}
            value={period.key}
            onChange={setSelectedKey}
            dotColor={RENK.turuncuKoyu}
            accessibilityLabel={`Dönem: ${period.label}`}
          />

          {current === null && !stats.loading && stats.failed ? (
            error(stats.reload)
          ) : current === null ? (
            loading
          ) : empty ? (
            <View testID="stats-empty" style={[styles.card, styles.emptyCard]}>
              <View style={styles.emptyTitleRow}>
                <Icon name="flag" color={RENK.pasifIkon} size={20} />
                <Text style={styles.emptyTitle}>{period.emptyTitle}</Text>
              </View>
              <Text style={styles.emptyBody}>Kayıt bıraktıkça sayıların ve grafiklerin burada görünür.</Text>
            </View>
          ) : (
            <>
              <View style={styles.numberRow}>
                <NumberCard testID="stats-entry-count" value={String(current.entryCount)} label="Kayıt" />
                {current.programDays > 0 ? (
                  <NumberCard
                    testID="stats-day-counter"
                    value={`${current.entryDays} / ${current.programDays}`}
                    label="Program günü"
                  />
                ) : null}
              </View>

              <View testID="stats-kinds" style={[styles.card, styles.section]}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  Türlere göre
                </Text>
                {current.kinds.map((row) => (
                  <KindBar key={row.kind} row={row} />
                ))}
              </View>

              {current.tags.length > 0 ? (
                <View testID="stats-tags" style={[styles.card, styles.section]}>
                  <Text style={styles.sectionTitle} accessibilityRole="header">
                    En çok kullandığın etiketler
                  </Text>
                  {current.tags.map((tag, index) => (
                    <View
                      key={tag.id}
                      style={[styles.tagRow, index > 0 && styles.tagDivider]}
                      accessible
                      accessibilityLabel={`${index + 1}. ${tag.name}, ${tag.count} kayıt`}
                    >
                      <View style={styles.rank}>
                        <Text style={styles.rankText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.tagName} numberOfLines={1}>
                        #{tag.name}
                      </Text>
                      <Text style={styles.tagCount}>{tag.count} kayıt</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          )}
          {/* Son 4 hafta seçili dönemden bağımsız: seçili dönemde kayıt olmasa da görünür. */}
          {current !== null && weekly.data && weekly.data.length > 0 ? <WeeklyCard weeks={weekly.data} /> : null}
        </ScrollView>
      )}
    </StackScene>
  );
}

function NumberCard({ value, label, testID }: { value: string; label: string; testID: string }) {
  return (
    <View testID={testID} style={[styles.card, styles.numberCard]} accessible accessibilityLabel={`${label} ${value}`}>
      <Text style={styles.numberValue}>{value}</Text>
      <Text style={styles.numberLabel}>{label}</Text>
    </View>
  );
}

/** Tür satırı: işaret, ad, çubuk ve "5 kayıt · %36". Sayı ve oran yazılı olduğu için siyah-beyazda da okunur. */
function KindBar({ row }: { row: KindRow<RecordKind> }) {
  const { color } = KIND_STYLES[row.kind];
  const label = kindLabel(row.kind);
  return (
    <View
      testID={`stats-kind-${row.kind}`}
      style={styles.kindRow}
      accessible
      accessibilityLabel={`${label}, ${row.count} kayıt, yüzde ${row.percent}`}
    >
      <View style={[styles.kindDot, { backgroundColor: color }]} />
      <Text style={styles.kindName} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.track}>
        {row.percent > 0 ? <View style={[styles.fill, { width: `${row.percent}%`, backgroundColor: color }]} /> : null}
      </View>
      <Text style={styles.kindValue}>
        {row.count} kayıt · %{row.percent}
      </Text>
    </View>
  );
}

/** 04 · GNL-10.2-T2: son 4 program haftası çubukları (son hafta vurgulu) ve geçen haftayla karşılaştırma. */
function WeeklyCard({ weeks }: { weeks: Week[] }) {
  const max = Math.max(1, ...weeks.map((week) => week.entryCount));
  const comparison = compareLastWeeks(weeks);
  return (
    <View testID="stats-weekly" style={[styles.card, styles.section]}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Son 4 hafta
      </Text>
      <View style={styles.weekBars}>
        {weeks.map((week, index) => {
          const label = shortWeekLabel(week.weekStart, week.weekEnd);
          const isLast = index === weeks.length - 1;
          return (
            <View
              key={week.weekStart}
              style={styles.weekColumn}
              accessible
              accessibilityLabel={`${label}, ${week.entryCount} kayıt`}
            >
              <Text style={styles.weekCount}>{week.entryCount}</Text>
              <View
                style={[
                  styles.weekBar,
                  { height: Math.max(4, Math.round((week.entryCount / max) * WEEK_BAR_MAX)) },
                  isLast ? styles.weekBarCurrent : null,
                ]}
              />
              <Text style={[styles.weekLabel, isLast && styles.weekLabelCurrent]} numberOfLines={1}>
                {label}
              </Text>
            </View>
          );
        })}
      </View>
      {comparison.kind === 'first' ? (
        <View testID="stats-weekly-first" style={styles.compareBox}>
          <Text style={styles.compareInfo}>Programın ilk haftasındasın. Karşılaştırma için önceki hafta gerekiyor.</Text>
        </View>
      ) : (
        <View
          testID="stats-weekly-compare"
          style={styles.compareBox}
          accessible
          accessibilityLabel={`Geçen haftaya göre ${diffText(comparison.diff)}`}
        >
          <View style={[styles.arrow, comparison.diff > 0 ? styles.arrowUp : comparison.diff < 0 ? styles.arrowDown : styles.arrowSame]}>
            <Text style={[styles.arrowText, comparison.diff > 0 ? styles.up : comparison.diff < 0 ? styles.down : styles.same]}>
              {comparison.diff > 0 ? '↑' : comparison.diff < 0 ? '↓' : '='}
            </Text>
          </View>
          <Text style={styles.compareText}>
            Geçen haftaya göre{' '}
            <Text style={comparison.diff > 0 ? styles.up : comparison.diff < 0 ? styles.down : styles.same}>
              {diffText(comparison.diff)}
            </Text>
          </Text>
        </View>
      )}
    </View>
  );
}

const WEEK_BAR_MAX = 96;

// Ölçüler tasarımdan (GNL-9/10-T0) ve Kazanım özetinden: 16 px kenar, kartlar köşe 18.
const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 40, gap: 14 },
  loading: { marginTop: 32 },
  card: { borderRadius: 18, padding: 18, backgroundColor: RENK.yuzey, ...CARD_SHADOW },
  numberRow: { flexDirection: 'row', gap: 12 },
  numberCard: { flex: 1, paddingVertical: 14, gap: 2 },
  numberValue: { fontFamily: FONT.bold, fontSize: 30, lineHeight: 36, color: RENK.metin },
  numberLabel: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 20, color: RENK.ikincil },
  section: { gap: 14 },
  sectionTitle: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  kindRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kindDot: { width: 10, height: 10, borderRadius: 2 },
  kindName: { width: 88, fontFamily: FONT.regular, fontSize: 15, lineHeight: 20, color: RENK.metin },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: RENK.bgMuted, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5 },
  kindValue: { minWidth: 92, textAlign: 'right', fontFamily: FONT.semibold, fontSize: 14, lineHeight: 19, color: RENK.metin },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  tagDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: RENK.cizgi },
  rank: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: RENK.bgMuted },
  rankText: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 16, color: RENK.ikincil },
  tagName: { flex: 1, fontFamily: FONT.medium, fontSize: 17, lineHeight: 22, color: RENK.metin },
  tagCount: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 19, color: RENK.ikincil },
  weekBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingTop: 8 },
  weekColumn: { flex: 1, alignItems: 'center', gap: 6 },
  weekCount: { fontFamily: FONT.semibold, fontSize: 15, lineHeight: 20, color: RENK.metin },
  weekBar: { width: '70%', borderRadius: 8, backgroundColor: '#B9BFCC' },
  weekBarCurrent: { backgroundColor: RENK.turuncuKoyu },
  weekLabel: { fontFamily: FONT.regular, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  weekLabelCurrent: { fontFamily: FONT.semibold, color: RENK.metin },
  compareBox: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 12, backgroundColor: RENK.zemin, ...CARD_SHADOW },
  compareInfo: { flex: 1, fontFamily: FONT.regular, fontSize: 15, lineHeight: 21, color: RENK.metin },
  compareText: { flex: 1, fontFamily: FONT.semibold, fontSize: 16, lineHeight: 22, color: RENK.metin },
  arrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  arrowUp: { backgroundColor: '#E3F4EA' },
  arrowDown: { backgroundColor: RENK.hataZemin },
  arrowSame: { backgroundColor: RENK.bgMuted },
  arrowText: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 20 },
  up: { color: '#1E7A46' },
  down: { color: RENK.hata },
  same: { color: RENK.ikincil },
  emptyCard: { backgroundColor: '#FFF8EC', gap: 8 },
  emptyTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emptyTitle: { flex: 1, fontFamily: FONT.bold, fontSize: 16, lineHeight: 22, color: RENK.metin },
  emptyBody: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.ikincil },
});
