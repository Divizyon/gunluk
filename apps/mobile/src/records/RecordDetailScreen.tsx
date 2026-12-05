import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { RecordDetail } from './record-types';
import {
  KIND_LABELS,
  VISIBILITY_DESCRIPTIONS,
  VISIBILITY_LABELS,
  formatProgramDay,
  formatRecordDate,
} from './record-labels';
import { fetchRecord } from './record-detail-query';

type Props = {
  recordId: string;
};

type State =
  | { status: 'loading' }
  | { status: 'ready'; record: RecordDetail }
  | { status: 'not_found' }
  | { status: 'error' };

// 21 · GNL-1.10-T3 (AC4): karta dokununca tam metin, görseller ve görünürlük bilgisiyle detay açılır.
// Diğer story'ler bu ekrana ekleme yapar: tarih-saat/sprint/Program dışı (23), tür etiketi (24),
// görünürlük değiştirme (28), düzenle ve sil.
export default function RecordDetailScreen({ recordId }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });
  // "Tekrar dene" bu sayacı artırır; yükleme effect'i yeniden çalışır.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchRecord(recordId)
      .then((record) => {
        if (cancelled) return;
        setState(record ? { status: 'ready', record } : { status: 'not_found' });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error('Kayıt detayı yüklenemedi', error);
        setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [recordId, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }, []);

  if (state.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (state.status === 'not_found') {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>Bu kayıt bulunamadı.</Text>
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>Kayıt yüklenemedi.</Text>
        <Pressable onPress={retry} accessibilityRole="button" style={styles.retryButton}>
          <Text style={styles.retryText}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  const { record } = state;
  const programDay = formatProgramDay(record.programDay);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.meta}>
        <Text style={styles.date}>{formatRecordDate(record.recordDate)}</Text>
        {programDay ? <Text style={styles.secondary}>{programDay}</Text> : null}
      </View>

      <View style={styles.tags}>
        <Text style={styles.tag}>{KIND_LABELS[record.kind]}</Text>
      </View>

      <Text style={styles.body} selectable>
        {record.body}
      </Text>

      {record.images.length > 0 ? (
        <View style={styles.images}>
          {record.images.map((image, i) => (
            <Image
              key={image.id}
              source={image.source}
              style={styles.image}
              resizeMode="cover"
              accessibilityLabel={`Görsel ${i + 1} / ${record.images.length}`}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.visibilityBox}>
        <Text style={styles.boxTitle}>Görünürlük</Text>
        <Text style={styles.visibilityLabel}>{VISIBILITY_LABELS[record.visibility]}</Text>
        <Text style={styles.secondary}>{VISIBILITY_DESCRIPTIONS[record.visibility]}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1c1f24',
  },
  secondary: {
    fontSize: 13,
    color: '#5b6270',
  },
  tags: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    fontSize: 12,
    color: '#1c1f24',
    backgroundColor: '#eef0f3',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#2b2f36',
  },
  images: {
    gap: 12,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    backgroundColor: '#eef0f3',
  },
  visibilityBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d9dce1',
    padding: 16,
    gap: 4,
  },
  boxTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5b6270',
    textTransform: 'uppercase',
  },
  visibilityLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1c1f24',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  infoText: {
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
