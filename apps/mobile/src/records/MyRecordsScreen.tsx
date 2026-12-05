import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import RecordCard from './RecordCard';
import MyRecordsEmptyState from './MyRecordsEmptyState';
import type { RecordSummary } from './record-types';
import { fetchMyRecords } from './my-records-query';

type Props = {
  onSelectRecord?: (record: RecordSummary) => void;
  onCreateRecord?: () => void;
};

type Status = 'loading' | 'ready' | 'error';

// 20 · GNL-1.10-T2: Kayıtlarım listesi. Aşağı kaydırınca sonraki 50 kayıt yüklenir (AC6).
export default function MyRecordsScreen({ onSelectRecord, onCreateRecord }: Props) {
  const [records, setRecords] = useState<RecordSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [pageLoading, setPageLoading] = useState(false);
  // onEndReached art arda tetiklenebildiği için aynı sayfanın iki kez istenmesini engeller.
  const requestInFlight = useRef(false);

  // "Tekrar dene" bu sayacı artırır; ilk sayfa effect'i yeniden çalışır.
  const [attempt, setAttempt] = useState(0);

  // İlk sayfa. State yalnızca yanıt gelince güncellenir; ekran kapandıysa geç gelen yanıt yok sayılır.
  useEffect(() => {
    let cancelled = false;
    requestInFlight.current = true;
    fetchMyRecords()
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
    try {
      const page = await fetchMyRecords({ cursor: nextCursor });
      setRecords((previous) => [...previous, ...page.records]);
      setNextCursor(page.nextCursor);
    } catch (error) {
      // Liste ekranda kalır; kullanıcı tekrar aşağı kaydırınca yeniden denenir.
      console.error('Kayıtlarım sonraki sayfa yüklenemedi', error);
    } finally {
      requestInFlight.current = false;
      setPageLoading(false);
    }
  }, [nextCursor]);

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
      data={records}
      keyExtractor={(record) => record.id}
      renderItem={({ item }) => <RecordCard record={item} onPress={onSelectRecord} />}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={Separator}
      onEndReached={loadNextPage}
      onEndReachedThreshold={0.5}
      ListFooterComponent={pageLoading ? <ActivityIndicator style={styles.footerLoading} /> : undefined}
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
  separator: {
    height: 12,
  },
  footerLoading: {
    marginVertical: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  errorText: {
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
    fontSize: 15,
    fontWeight: '600',
    color: '#1c1f24',
  },
});
