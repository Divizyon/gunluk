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

import RecordImageViewer from './RecordImageViewer';
import type { RecordDetail } from './record-types';
import {
  OFF_PROGRAM_LABEL,
  formatCreatedAt,
  formatEditedAt,
  formatProgramDay,
  kindLabel,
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

// 21 · GNL-1.10-T3 (AC4): karta dokununca tam metin ve görsellerle detay açılır.
// Görünürlük bilgisi yok: PO revizyonuyla (6 Aralık, GNL-1.8) her kayıt programa kayıtlı herkese açık.
// 23 · GNL-1.2-T4 (AC4, AC5): oluşturulma tarihi-saati, program günü, sprint ve Program dışı gün etiketi.
// Diğer story'ler bu ekrana ekleme yapar: tür etiketi (24), düzenle ve sil.
export default function RecordDetailScreen({ recordId }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });
  // "Tekrar dene" bu sayacı artırır; yükleme effect'i yeniden çalışır.
  const [attempt, setAttempt] = useState(0);
  // Tam ekran açık görselin sırası (26 · GNL-1.7-T3); null iken kapalı.
  const [openImage, setOpenImage] = useState<number | null>(null);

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
        <Text style={styles.date}>{formatCreatedAt(record.createdAt)}</Text>
        {programDay ? <Text style={styles.secondary}>{programDay}</Text> : null}
      </View>

      <View style={styles.tags}>
        <Text style={styles.tag}>{kindLabel(record.kind)}</Text>
        {record.isOffProgram ? <Text style={[styles.tag, styles.offProgramTag]}>{OFF_PROGRAM_LABEL}</Text> : null}
      </View>

      {record.sprintName ? (
        <Text style={styles.secondary} accessibilityLabel={`Sprint: ${record.sprintName}`}>
          {record.sprintName}
        </Text>
      ) : null}

      {/* 32 · GNL-1.12-T3 (AC4): düzenlenen kayıtta etiket ve son düzenleme zamanı. */}
      {record.editedAt ? (
        <Text style={styles.secondary}>Düzenlendi · {formatEditedAt(record.editedAt)}</Text>
      ) : null}

      <Text style={styles.body} selectable>
        {record.body}
      </Text>

      {record.images.length > 0 ? (
        <View style={styles.images}>
          {record.images.map((image, i) => (
            // Boyutu çerçeve belirler; görsel onu doldurur. Görselin kendi boyutu (ör. 1600 px) yerleşime
            // girmez, kartı taşırmaz.
            // Dokununca tam ekran açılır, yana kaydırarak diğerlerine geçilir (26 · GNL-1.7-T3).
            <Pressable
              key={image.id}
              onPress={() => setOpenImage(i)}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Görsel ${i + 1} / ${record.images.length}, tam ekran aç`}
              style={({ pressed }) => [styles.imageFrame, pressed && styles.pressed]}
            >
              <Image source={image.source} style={StyleSheet.absoluteFill} resizeMode="cover" />
            </Pressable>
          ))}
        </View>
      ) : null}

      <RecordImageViewer
        images={record.images}
        openIndex={openImage}
        onClose={() => setOpenImage(null)}
      />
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
  offProgramTag: {
    backgroundColor: '#fdf1d6',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#2b2f36',
  },
  images: {
    gap: 12,
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#eef0f3',
  },
  pressed: {
    opacity: 0.7,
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
