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
import { formatEditedAt, formatProgramDay, formatRecordDate } from './record-labels';
import RecordKindTag from './RecordKindTag';
import { fetchRecord } from './record-detail-query';

type Props = {
  recordId: string;
};

type State =
  | { status: 'loading' }
  | { status: 'ready'; record: RecordDetail }
  | { status: 'not_found' }
  | { status: 'error' };

// 21 · GNL-1.10-T3 (AC4): karta dokununca tam metin ve görsellerle detay açılır.
// Görünürlük bilgisi yok: PO revizyonuyla (6 Aralık, GNL-1.8) her kayıt programa kayıtlı herkese açık.
// Diğer story'ler bu ekrana ekleme yapar: tarih-saat/sprint/Program dışı (23), tür etiketi (24),
// düzenle ve sil.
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
        <RecordKindTag kind={record.kind} />
      </View>

      <Text style={styles.body} selectable>
        {record.body}
      </Text>

      {record.images.length > 0 ? (
        <View style={styles.images}>
          {record.images.map((image, i) => (
            // Boyutu çerçeve belirler; görsel onu doldurur. Görselin kendi boyutu (ör. 1600 px) yerleşime
            // girmez, kartı taşırmaz.
            <View key={image.id} style={styles.imageFrame}>
              <Image
                source={image.source}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
                accessibilityLabel={`Görsel ${i + 1} / ${record.images.length}`}
              />
            </View>
          ))}
        </View>
      ) : null}

      {/* 32 · GNL-1.12-T3 (AC4): düzenlenen kayıtta etiket ve son düzenleme zamanı.
          Tasarımdaki bilgi kartı (Demo Tasarımı · Kayıt detayı): etiket solda, değer sağda. */}
      {record.editedAt ? (
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Düzenlendi</Text>
            <Text style={styles.infoValue}>{formatEditedAt(record.editedAt)}</Text>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Tasarım (Demo Tasarımı · Kayıt detayı): 18 px kenar boşluğu, öğeler arası 14 px.
  content: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 14,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 15,
    fontWeight: '700',
    color: '#212121',
  },
  secondary: {
    fontSize: 13,
    color: '#60697B',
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
    fontSize: 15.5,
    lineHeight: 24,
    color: '#212121',
  },
  images: {
    gap: 12,
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#EDEFF4',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: '#1E2228',
    shadowOpacity: 0.07,
    shadowRadius: 17,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11,
  },
  infoLabel: {
    fontSize: 14,
    color: '#60697B',
  },
  infoValue: {
    fontSize: 14,
    color: '#212121',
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
