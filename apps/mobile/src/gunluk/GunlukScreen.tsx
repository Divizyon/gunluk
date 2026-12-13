import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  addMonths,
  buildMonthCells,
  dateKey,
  defaultSelectedDay,
  formatDayHeading,
  formatDayMonth,
  formatMonthTitle,
  monthOf,
  WEEKDAY_HEADERS,
  type MonthRef,
} from '../calendar/calendar-grid';
import { fetchEvents, type CalendarEvent } from '../calendar/events-query';
import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { useMembership } from '../oturum/membership';
import { useOturum } from '../oturum/OturumSaglayici';
import PassiveNotice from '../records/PassiveNotice';
import RecordCard from '../records/RecordCard';
import type { RecordSummary } from '../records/record-types';
import { useToday } from '../records/use-today';
import { FONT } from '../theme/fonts';
import GlassButton from '../ui/glass/GlassButton';
import GlassView from '../ui/glass/GlassView';
import { BOTTOM_BAR_SPACE } from '../ui/glass/layout';
import Icon from '../ui/Icon';
import StatusMessage from '../ui/StatusMessage';
import TabScene from '../ui/TabScene';
import { fetchMonthRecords } from './month-records-query';

const CELL_HEIGHT = 46;
const DAY_CIRCLE = 38;

/**
 * GÜNLÜK (açılış ekranı, docs/tasarim/design-rules.md §8): takvimde yalnız kendi kayıtların ve program etkinlikleri;
 * seçili günün etkinlikleri ve kayıtları altında. Ana eylem "Kayıt ekle" sağ üstte turuncu cam düğmedir.
 * Etkinlik yeri ve "etkinlikten kayıt" bilgisi veritabanında henüz yok; etkinlik ayrıntı ekranı ayrı iş (K-09).
 */
export default function GunlukScreen() {
  const today = useToday();
  const { kullanici } = useOturum();
  // 04 · GNL-4.2-T1: pasif katılımcı eski kayıtlarını görür, "Kayıt ekle" yoktur (AC2); ilk açılışta bir kez bilgi çıkar (AC4).
  // Durum okunurken düğme çizilmez, sonradan kaybolmasın.
  const membership = useMembership();
  const [month, setMonth] = useState<MonthRef>(() => monthOf(today));
  const [selected, setSelected] = useState(today);

  const monthKey = `${month.year}-${month.month}`;
  // Sonuç hangi aya ait olduğunu da taşır; ay değişince eski ayın verisi yenisi gelene dek gösterilmez.
  const load = useCallback(
    async () => {
      const [events, records] = await Promise.all([fetchEvents(month), fetchMonthRecords(month)]);
      return { monthKey, events, records };
    },
    [month, monthKey],
  );
  const { data, failed, loading, refreshing, reload, refresh } = useAsyncData(load);
  useReloadOnFocus(reload);

  const current = data && data.monthKey === monthKey ? data : null;

  const eventsByDay = useMemo(() => groupByDay(current?.events ?? [], (event) => event.day), [current]);
  const recordsByDay = useMemo(() => groupByDay(current?.records ?? [], (record) => record.recordDate), [current]);

  const goToMonth = (delta: number) => {
    const next = addMonths(month, delta);
    setMonth(next);
    setSelected(defaultSelectedDay(next, today));
  };

  const cells = useMemo(() => buildMonthCells(month), [month]);
  const rows = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));

  const selectedEvents = eventsByDay.get(selected) ?? [];
  const selectedRecords = recordsByDay.get(selected) ?? [];

  return (
    <TabScene>
      <SafeAreaView style={styles.screen} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={RENK.metin} colors={[RENK.metin]} />
          }
        >
          <View style={styles.titleRow}>
            <View style={styles.titleText}>
              <Text style={styles.title} accessibilityRole="header">
                Günlük
              </Text>
              <Text testID="calendar-month" style={styles.subtitle}>
                {formatMonthTitle(month)}
              </Text>
            </View>
            {membership === 'active' ? (
              <GlassButton
                testID="add-record-button"
                label="Kayıt ekle"
                accessibilityLabel="Kayıt ekle"
                height={60}
                onPress={() => router.push('/create-record')}
                icon={
                  <View style={styles.plusBox}>
                    <Icon name="plus" color={RENK.turuncuUstu} size={22} />
                  </View>
                }
                style={styles.addButton}
              />
            ) : null}
          </View>

          {membership === 'passive' && kullanici ? <PassiveNotice userId={kullanici.id} /> : null}

          <GlassView variant="flat" radius={18} style={styles.calendarCard}>
            <View style={styles.monthRow}>
              <MonthButton label="Önceki ay" icon="chevron-left" onPress={() => goToMonth(-1)} />
              <Text style={styles.monthTitle}>{formatMonthTitle(month)}</Text>
              <MonthButton label="Sonraki ay" icon="chevron-right" onPress={() => goToMonth(1)} />
            </View>
            <View style={styles.weekRow}>
              {WEEKDAY_HEADERS.map((weekday) => (
                <Text key={weekday} style={styles.weekday}>
                  {weekday}
                </Text>
              ))}
            </View>
            {rows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.weekRow}>
                {row.map((day, columnIndex) => {
                  if (day === null) return <View key={columnIndex} style={styles.cell} />;
                  const date = dateKey(month, day);
                  return (
                    <DayCell
                      key={columnIndex}
                      day={day}
                      date={date}
                      eventCount={eventsByDay.get(date)?.length ?? 0}
                      recordCount={recordsByDay.get(date)?.length ?? 0}
                      isToday={date === today}
                      isSelected={date === selected}
                      onPress={() => setSelected(date)}
                    />
                  );
                })}
              </View>
            ))}
          </GlassView>

          <Legend />

          <Text style={styles.dayHeading} accessibilityRole="header">
            {formatDayHeading(selected)}
          </Text>

          {current === null && !loading && failed ? (
            <StatusMessage
              testID="calendar-error"
              title="Günlüğün yüklenemedi"
              body="Bağlantını kontrol edip tekrar dene."
              actionLabel="Tekrar dene"
              onAction={reload}
            />
          ) : current === null ? (
            <ActivityIndicator
              testID="calendar-loading"
              color={RENK.metin}
              accessibilityLabel="Günlük yükleniyor"
              style={styles.loading}
            />
          ) : selectedEvents.length === 0 && selectedRecords.length === 0 ? (
            <Text testID="calendar-empty" style={styles.emptyDay}>
              Bu günde etkinlik ya da kaydın yok.
            </Text>
          ) : (
            <View style={styles.list}>
              {selectedEvents.map((event) => (
                <EventCard key={`event-${event.id}`} event={event} />
              ))}
              {selectedRecords.map((record) => (
                <RecordCard
                  key={record.id}
                  record={record}
                  onPress={(item: RecordSummary) => router.push({ pathname: '/my-records/[id]', params: { id: item.id } })}
                />
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </TabScene>
  );
}

function groupByDay<T>(items: T[], dayOf: (item: T) => string): Map<string, T[]> {
  const byDay = new Map<string, T[]>();
  for (const item of items) {
    const day = dayOf(item);
    byDay.set(day, [...(byDay.get(day) ?? []), item]);
  }
  return byDay;
}

function MonthButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: 'chevron-left' | 'chevron-right';
  onPress: () => void;
}) {
  return (
    <GlassButton
      variant="clear"
      accessibilityLabel={label}
      height={44}
      onPress={onPress}
      icon={<Icon name={icon} color={RENK.metin} size={20} />}
      style={styles.monthButton}
    />
  );
}

type DayCellProps = {
  day: number;
  date: string;
  eventCount: number;
  recordCount: number;
  isToday: boolean;
  isSelected: boolean;
  onPress: () => void;
};

function DayCell({ day, date, eventCount, recordCount, isToday, isSelected, onPress }: DayCellProps) {
  // Renk tek başına anlam taşımaz: bugün = halka + kalın yazı, seçili = dolgu, kayıt/etkinlik = nokta + ekran okuyucu etiketi.
  const label = [
    formatDayMonth(date),
    recordCount > 0 ? `${recordCount} kayıt` : null,
    eventCount > 0 ? `${eventCount} etkinlik` : null,
    isToday ? 'bugün' : null,
    isSelected ? 'seçili' : null,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
      style={styles.cell}
    >
      <View style={[styles.dayCircle, isSelected && styles.dayCircleSelected, isToday && styles.dayCircleToday]}>
        <Text style={[styles.dayNumber, (isToday || isSelected) && styles.dayNumberStrong]}>{day}</Text>
      </View>
      <View style={styles.dots}>
        {recordCount > 0 ? <View style={[styles.dot, { backgroundColor: RENK.turuncuKoyu }]} /> : null}
        {eventCount > 0 ? <View style={[styles.dot, { backgroundColor: RENK.baglanti }]} /> : null}
      </View>
    </Pressable>
  );
}

function Legend() {
  return (
    <View style={styles.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: RENK.turuncuKoyu }]} />
        <Text style={styles.legendText}>Kaydın var</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.dot, { backgroundColor: RENK.baglanti }]} />
        <Text style={styles.legendText}>Program etkinliği</Text>
      </View>
    </View>
  );
}

function EventCard({ event }: { event: CalendarEvent }) {
  return (
    <View style={styles.eventCard}>
      <View style={styles.eventBar} />
      <View style={styles.eventText}>
        <Text style={styles.eventTime}>{event.timeRange}</Text>
        <Text style={styles.eventTitle}>{event.title}</Text>
      </View>
    </View>
  );
}

// Ölçüler tasarımdan: yan boşluk 16, başlık 28/32, kart köşesi 18, hücre 46, gün dairesi 38, nokta 6.
const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: BOTTOM_BAR_SPACE, gap: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  titleText: { flex: 1, minWidth: 0 },
  title: { fontFamily: FONT.bold, fontSize: 28, lineHeight: 32, letterSpacing: -0.56, color: RENK.metin },
  subtitle: { marginTop: 4, fontFamily: FONT.semibold, fontSize: 13, lineHeight: 16, color: RENK.ikincil },
  addButton: { flexShrink: 0 },
  plusBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  calendarCard: { paddingTop: 10, paddingHorizontal: 8, paddingBottom: 6 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 6 },
  monthButton: { width: 44 },
  monthTitle: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 22, color: RENK.metin },
  weekRow: { flexDirection: 'row' },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONT.semibold,
    fontSize: 12,
    lineHeight: 20,
    color: RENK.ikincil,
    marginBottom: 6,
  },
  cell: { flex: 1, height: CELL_HEIGHT, alignItems: 'center' },
  dayCircle: {
    width: DAY_CIRCLE,
    height: DAY_CIRCLE,
    borderRadius: DAY_CIRCLE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  dayCircleSelected: { backgroundColor: RENK.yumusak, borderColor: RENK.turuncuKoyu },
  dayCircleToday: { borderColor: RENK.metin },
  dayNumber: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 20, color: RENK.metin },
  dayNumberStrong: { fontFamily: FONT.bold },
  dots: { position: 'absolute', bottom: 3, flexDirection: 'row', gap: 3 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 16, rowGap: 8, paddingHorizontal: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontFamily: FONT.regular, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  dayHeading: { marginTop: 2, fontFamily: FONT.semibold, fontSize: 17, lineHeight: 24, color: RENK.metin },
  loading: { paddingVertical: 24 },
  emptyDay: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.ikincil },
  list: { gap: 12 },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 14,
    backgroundColor: RENK.yuzey,
    borderRadius: 18,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    shadowColor: '#1E2228',
    shadowOpacity: 0.07,
    shadowRadius: 17,
    shadowOffset: { width: 0, height: 5 },
    elevation: 1,
  },
  eventBar: { width: 4, borderRadius: 2, backgroundColor: RENK.baglanti },
  eventText: { flex: 1, minWidth: 0, gap: 6 },
  eventTime: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  eventTitle: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 22, color: RENK.metin },
});
