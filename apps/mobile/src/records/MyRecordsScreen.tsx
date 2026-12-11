import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import RecordCard from './RecordCard';
import MyRecordsEmptyState from './MyRecordsEmptyState';
import { formatDayHeader, groupByDay, type JournalRow } from './journal-days';
import { fetchJournalPage, type JournalRecord } from './journal-query';
import { FONT } from '../theme/fonts';

type Props = {
  onSelectRecord?: (record: JournalRecord) => void;
  onCreateRecord?: () => void;
};

type Status = 'loading' | 'ready' | 'error';

// 20 · GNL-1.10-T2: Kayıtlarım listesi. Aşağı kaydırınca sonraki 50 kayıt yüklenir (AC6).
// 03 · GNL-4.1-T2: Günlüğüm. Kayıtlar en yeni üstte, gün başlıklarıyla gruplanır (AC2). Liste sekmede açık kaldığı
// için detaydan dönünce kaydırma konumu korunur (AC5).
export default function MyRecordsScreen({ onSelectRecord, onCreateRecord }: Props) {
  const [records, setRecords] = useState<JournalRecord[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [pageLoading, setPageLoading] = useState(false);
  // Sonraki sayfa yüklenemezse listenin altında "Tekrar dene" gösterilir. Kullanıcı listenin sonundaysa
  // liste değişmediği için onEndReached bir daha tetiklenmez; yeniden deneme bu butonla yapılır.
  const [pageError, setPageError] = useState(false);
  // onEndReached art arda tetiklenebildiği için aynı sayfanın iki kez istenmesini engeller.
  const requestInFlight = useRef(false);

  // "Tekrar dene" bu sayacı artırır; ilk sayfa effect'i yeniden çalışır.
  const [attempt, setAttempt] = useState(0);

  // İlk sayfa. State yalnızca yanıt gelince güncellenir; ekran kapandıysa geç gelen yanıt yok sayılır.
  useEffect(() => {
    let cancelled = false;
    requestInFlight.current = true;
    fetchJournalPage()
      .then((page) => {
        if (cancelled) return;
        setRecords(page.records);
        setNextCursor(page.nextCursor);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error('Kayıtlarım ilk sayfa yüklenemedi', error);
        setStatus('error');
      })
      .finally(() => {
        requestInFlight.current = false;
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const loadNextPage = useCallback(async () => {
    if (requestInFlight.current || nextCursor === null) {
      return;
    }
    requestInFlight.current = true;
    setPageLoading(true);
    setPageError(false);
    try {
      const page = await fetchJournalPage({ cursor: nextCursor });
      setRecords((previous) => [...previous, ...page.records]);
      setNextCursor(page.nextCursor);
    } catch (error) {
      // Yüklenen kayıtlar ekranda kalır; altta hata ve "Tekrar dene" çıkar.
      console.error('Kayıtlarım sonraki sayfa yüklenemedi', error);
      setPageError(true);
    } finally {
      requestInFlight.current = false;
      setPageLoading(false);
    }
  }, [nextCursor]);

  const rows = useMemo(() => groupByDay(records), [records]);

  const renderRow = useCallback(
    ({ item, index }: { item: JournalRow<JournalRecord>; index: number }) =>
      item.type === 'day' ? (
        <Text
          style={[styles.dayHeader, index > 0 && styles.dayHeaderSpaced]}
          accessibilityRole="header"
          testID="journal-day-header"
        >
          {formatDayHeader(item.date, item.programDay)}
        </Text>
      ) : (
        <RecordCard record={item.record} onPress={onSelectRecord} />
      ),
    [onSelectRecord],
  );

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((previous) => previous + 1);
  }, []);

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Kayıtların yüklenemedi.</Text>
        <Pressable onPress={retry} accessibilityRole="button" style={styles.retryButton}>
          <Text style={styles.retryText}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  if (records.length === 0) {
    return <MyRecordsEmptyState onCreateRecord={onCreateRecord} />;
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={(row) => row.key}
      renderItem={renderRow}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={Separator}
      onEndReached={loadNextPage}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        pageLoading ? (
          <ActivityIndicator style={styles.footerLoading} />
        ) : pageError ? (
          <View style={styles.footerError}>
            <Text style={styles.footerErrorText}>Kayıtlar yüklenemedi</Text>
            <Pressable
              onPress={() => void loadNextPage()}
              accessibilityRole="button"
              accessibilityLabel="Kayıtlar yüklenemedi, tekrar dene"
              hitSlop={8}
              style={styles.footerRetry}
            >
              <Text style={styles.retryText}>Tekrar dene</Text>
            </Pressable>
          </View>
        ) : undefined
      }
    />
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
  },
  // Tasarım: kartlar arası 12 px; başlık ile ilk kart arası da aynı.
  separator: {
    height: 12,
  },
  // Gün başlığı: "9 Aralık Çarşamba · Gün 12" (tasarım kuralları §6.8).
  dayHeader: {
    fontFamily: FONT.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: '#1c1f24',
  },
  // Önceki günün son kartıyla arasında daha geniş boşluk: günler gözle ayrılsın.
  dayHeaderSpaced: {
    marginTop: 16,
  },
  footerLoading: {
    marginVertical: 16,
  },
  footerError: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 8,
  },
  footerErrorText: {
    fontFamily: FONT.regular,
    fontSize: 15,
    color: '#2b2f36',
  },
  // Dokunma alanı en az 44 px: 12 + 20 + 12.
  footerRetry: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  errorText: {
    fontFamily: FONT.regular,
    fontSize: 15,
    color: '#2b2f36',
  },
  retryButton: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1c1f24',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryText: {
    fontFamily: FONT.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: '#1c1f24',
  },
});
