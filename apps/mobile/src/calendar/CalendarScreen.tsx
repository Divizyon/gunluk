import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { useToday } from '../records/use-today';
import { CARD_SHADOW } from '../ui/card-shadow';
import Icon from '../ui/Icon';
import ScreenHeader from '../ui/ScreenHeader';
import StatusMessage from '../ui/StatusMessage';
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
} from './calendar-grid';
import { fetchEvents, type CalendarEvent } from './events-query';

const CELL_HEIGHT = 46;
const DAY_CIRCLE = 38;

/**
 * TAKVİM (tasarım: "Takvim"): ay görünümü, etkinlik olan günlerde nokta, seçili günün etkinlikleri altta listelenir.
 * Etkinlik yeri ve "etkinlikten kayıt" bilgisi veritabanında henüz yok; etkinlik ayrıntı ekranı ayrı iş (K-09).
 */
export default function CalendarScreen() {
  const today = useToday();
  const [month, setMonth] = useState<MonthRef>(() => monthOf(today));
  const [selected, setSelected] = useState(today);

  const monthKey = `${month.year}-${month.month}`;
  // Sonuç hangi aya ait olduğunu da taşır; ay değişince eski ayın etkinlikleri yenisi gelene dek gösterilmez.
  const load = useCallback(async () => ({ monthKey, events: await fetchEvents(month) }), [month, monthKey]);
  const { data, failed, loading, refreshing, reload, refresh } = useAsyncData(load);
  useReloadOnFocus(reload);

  const events: CalendarEvent[] | null = data && data.monthKey === monthKey ? data.events : null;

  const eventsByDay = useMemo(() => {
    const byDay = new Map<string, CalendarEvent[]>();
    for (const event of events ?? []) {
      byDay.set(event.day, [...(byDay.get(event.day) ?? []), event]);
    }
    return byDay;
  }, [events]);

  const goToMonth = (delta: number) => {
    const next = addMonths(month, delta);
    setMonth(next);
    setSelected(defaultSelectedDay(next, today));
  };

  const cells = useMemo(() => buildMonthCells(month), [month]);
  const rows = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7));

  const subtitle =
    events === null
      ? formatMonthTitle(month)
      : `${formatMonthTitle(month)} · ${events.length === 0 ? 'Etkinlik yok' : `${events.length} etkinlik`}`;
  const selectedEvents = eventsByDay.get(selected) ?? [];

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={RENK.metin}
            colors={[RENK.metin]}
          />
        }
      >
        <ScreenHeader
          title="Takvim"
          subtitle={subtitle}
          subtitleTestID="calendar-month"
          right={
            <View style={styles.monthButtons}>
              <MonthButton label="Önceki ay" icon="chevron-left" onPress={() => goToMonth(-1)} />
              <MonthButton label="Sonraki ay" icon="chevron-right" onPress={() => goToMonth(1)} />
            </View>
          }
        />

        <View style={styles.calendarCard}>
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
                    isToday={date === today}
                    isSelected={date === selected}
                    onPress={() => setSelected(date)}
                  />
                );
              })}
            </View>
          ))}
        </View>

        <Legend />

        <Text style={styles.dayHeading} accessibilityRole="header">
          {formatDayHeading(selected)}
        </Text>

        {events === null && !loading && failed ? (
          <StatusMessage
            testID="calendar-error"
            title="Etkinlikler yüklenemedi"
            body="Bağlantını kontrol edip tekrar dene."
            actionLabel="Tekrar dene"
            onAction={reload}
          />
        ) : events === null ? (
          <ActivityIndicator
            testID="calendar-loading"
            color={RENK.metin}
            accessibilityLabel="Etkinlikler yükleniyor"
            style={styles.loading}
          />
        ) : selectedEvents.length === 0 ? (
          <Text testID="calendar-empty" style={styles.emptyDay}>
            Bu günde etkinlik yok.
          </Text>
        ) : (
          selectedEvents.map((event) => <EventCard key={event.id} event={event} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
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
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.monthButton, pressed && styles.pressed]}
    >
      <Icon name={icon} color={RENK.metin} size={20} />
    </Pressable>
  );
}

type DayCellProps = {
  day: number;
  date: string;
  eventCount: number;
  isToday: boolean;
  isSelected: boolean;
  onPress: () => void;
};

function DayCell({ day, date, eventCount, isToday, isSelected, onPress }: DayCellProps) {
  // Renk tek başına anlam taşımaz: bugün = halka + kalın yazı, seçili = dolgu, etkinlik = nokta + ekran okuyucu etiketi.
  const label = [
    formatDayMonth(date),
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
      <View
        style={[
          styles.dayCircle,
          isSelected && styles.dayCircleSelected,
          isToday && styles.dayCircleToday,
        ]}
      >
        <Text style={[styles.dayNumber, (isToday || isSelected) && styles.dayNumberStrong]}>{day}</Text>
      </View>
      {eventCount > 0 ? <View style={styles.eventDot} /> : null}
    </Pressable>
  );
}

function Legend() {
  return (
    <View style={styles.legend} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.legendItem}>
        <View style={styles.legendDot} />
        <Text style={styles.legendText}>Etkinlik var</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendSwatch, styles.swatchToday]} />
        <Text style={styles.legendText}>Bugün</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendSwatch, styles.swatchSelected]} />
        <Text style={styles.legendText}>Seçili gün</Text>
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

// Ölçüler tasarımdan: hücre 46, gün dairesi 38, nokta 6, kart yarıçapı 8, liste ekranı kenarı 16.
// Etkinlik kartının sol çubuğu tasarımda sarıdır; ekranda tek sarı öğe kuralı (`+`) için nötr tutuldu.
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
  content: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 16, gap: 14 },
  monthButtons: { flexDirection: 'row', gap: 8 },
  monthButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  calendarCard: {
    backgroundColor: RENK.yuzey,
    borderRadius: 8,
    paddingTop: 12,
    paddingHorizontal: 8,
    paddingBottom: 6,
    ...CARD_SHADOW,
  },
  weekRow: { flexDirection: 'row' },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '600',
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
  dayCircleSelected: { backgroundColor: RENK.yumusak, borderColor: RENK.vurgu },
  dayCircleToday: { borderColor: RENK.metin },
  dayNumber: { fontSize: 15, lineHeight: 20, fontWeight: '500', color: RENK.metin },
  dayNumberStrong: { fontWeight: '700' },
  eventDot: {
    position: 'absolute',
    bottom: 3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: RENK.baglanti,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 16,
    rowGap: 8,
    paddingHorizontal: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendText: { fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  legendDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: RENK.baglanti },
  legendSwatch: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5 },
  swatchToday: { borderColor: RENK.metin },
  swatchSelected: { backgroundColor: RENK.yumusak, borderColor: RENK.vurgu },
  dayHeading: { marginTop: 2, fontSize: 17, lineHeight: 24, fontWeight: '600', color: RENK.metin },
  loading: { paddingVertical: 24 },
  emptyDay: { fontSize: 15, lineHeight: 22, color: RENK.ikincil },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 14,
    backgroundColor: RENK.yuzey,
    borderRadius: 8,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    ...CARD_SHADOW,
  },
  eventBar: { width: 4, borderRadius: 2, backgroundColor: RENK.borderStrong },
  eventText: { flex: 1, minWidth: 0, gap: 6 },
  eventTime: { fontSize: 13, lineHeight: 18, fontWeight: '600', color: RENK.ikincil },
  eventTitle: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: RENK.metin },
});
