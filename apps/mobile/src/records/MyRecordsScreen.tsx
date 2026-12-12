import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import KindFilterBar from './KindFilterBar';
import RecordCard from './RecordCard';
import MyRecordsEmptyState from './MyRecordsEmptyState';
import type { RecordKind, RecordSummary } from './record-types';
import { fetchMyRecords } from './my-records-query';

type Props = {
  onSelectRecord?: (record: RecordSummary) => void;
  onCreateRecord?: () => void;
};

type Status = 'loading' | 'ready' | 'error';

// 20 · GNL-1.10-T2: Kayıtlarım listesi. Aşağı kaydırınca sonraki 50 kayıt yüklenir (AC6).
// 35 · GNL-1.11-T2: üstte tür filtre çubuğu (Tümü + beş tür); tür seçilince liste o türle baştan yüklenir,
// sayfalama filtreyle birlikte çalışır (34 · GNL-1.11-T1). Seçili türde kayıt yoksa "Bu türde kayıt yok" (AC3).
export default function MyRecordsScreen({ onSelectRecord, onCreateRecord }: Props) {
  // Seçili tür; null "Tümü" (varsayılan, AC1).
  const [kind, setKind] = useState<RecordKind | null>(null);
  const [records, setRecords] = useState<RecordSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [pageLoading, setPageLoading] = useState(false);
  // Sonraki sayfa yüklenemezse listenin altında "Tekrar dene" gösterilir. Kullanıcı listenin sonundaysa
  // liste değişmediği için onEndReached bir daha tetiklenmez; yeniden deneme bu butonla yapılır.
  const [pageError, setPageError] = useState(false);
  // onEndReached art arda tetiklenebildiği için aynı sayfanın iki kez istenmesini engeller.
  const requestInFlight = useRef(false);
  // Her tür değişiminde artar. Eski türle başlamış bir sonraki-sayfa isteği geç dönerse yeni listeye eklenmez.
  const generation = useRef(0);

  // "Tekrar dene" bu sayacı artırır; ilk sayfa effect'i yeniden çalışır.
  const [attempt, setAttempt] = useState(0);

  // İlk sayfa. State yalnızca yanıt gelince güncellenir; ekran kapandıysa geç gelen yanıt yok sayılır.
  useEffect(() => {
    let cancelled = false;
    generation.current += 1;
    requestInFlight.current = true;
    fetchMyRecords({ kind })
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
  }, [attempt, kind]);

  const loadNextPage = useCallback(async () => {
    if (requestInFlight.current || nextCursor === null) {
      return;
    }
    const requestGeneration = generation.current;
    requestInFlight.current = true;
    setPageLoading(true);
    setPageError(false);
    try {
      const page = await fetchMyRecords({ cursor: nextCursor, kind });
      // Bu arada tür değiştiyse sonuç eski türe ait; yok sayılır.
      if (requestGeneration !== generation.current) return;
      setRecords((previous) => [...previous, ...page.records]);
      setNextCursor(page.nextCursor);
    } catch (error) {
      if (requestGeneration !== generation.current) return;
      // Yüklenen kayıtlar ekranda kalır; altta hata ve "Tekrar dene" çıkar.
      console.error('Kayıtlarım sonraki sayfa yüklenemedi', error);
      setPageError(true);
    } finally {
      if (requestGeneration === generation.current) {
        requestInFlight.current = false;
        setPageLoading(false);
      }
    }
  }, [nextCursor, kind]);

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((previous) => previous + 1);
  }, []);

  const selectKind = useCallback(
    (next: RecordKind | null) => {
      if (next === kind) return;
      // Yoldaki eski tür isteklerinin sonucu bu andan itibaren yok sayılır (effect de ayrıca artırır).
      generation.current += 1;
      // Liste yeni türle baştan yüklenir; eski türün kayıtları ve imleci bırakılır.
      setRecords([]);
      setNextCursor(null);
      setPageError(false);
      setPageLoading(false);
      setStatus('loading');
      setKind(next);
    },
    [kind],
  );

  // Hiç kaydı olmayan kullanıcıya filtre gösterilmez; mevcut boş durum ve "Kayıt oluştur" görünür (GNL-1.10 AC5).
  if (status === 'ready' && records.length === 0 && kind === null) {
    return <MyRecordsEmptyState onCreateRecord={onCreateRecord} />;
  }

  return (
    <View style={styles.container}>
      <KindFilterBar selected={kind} onSelect={selectKind} />
      {status === 'loading' ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : status === 'error' ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Kayıtların yüklenemedi.</Text>
          <Pressable onPress={retry} accessibilityRole="button" style={styles.retryButton}>
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      ) : records.length === 0 ? (
        // AC3: seçili türde kayıt yok.
        <View style={styles.center}>
          <Text style={styles.emptyFilterText}>Bu türde kayıt yok</Text>
        </View>
      ) : (
        <RecordList
          records={records}
          onSelectRecord={onSelectRecord}
          onEndReached={loadNextPage}
          pageLoading={pageLoading}
          pageError={pageError}
        />
      )}
    </View>
  );
}

type RecordListProps = {
  records: RecordSummary[];
  onSelectRecord?: (record: RecordSummary) => void;
  onEndReached: () => Promise<void>;
  pageLoading: boolean;
  pageError: boolean;
};

function RecordList({ records, onSelectRecord, onEndReached, pageLoading, pageError }: RecordListProps) {
  const loadNextPage = onEndReached;
  return (
    <FlatList
      data={records}
      keyExtractor={(record) => record.id}
      renderItem={({ item }) => <RecordCard record={item} onPress={onSelectRecord} />}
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
  container: {
    flex: 1,
  },
  emptyFilterText: {
    fontSize: 15,
    color: '#2b2f36',
  },
  list: {
    padding: 16,
  },
  // Tasarım: kartlar arası 16 px.
  separator: {
    height: 16,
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
    lineHeight: 20,
    fontWeight: '600',
    color: '#1c1f24',
  },
});
