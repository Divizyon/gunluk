import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { textPreview } from '@gunluk/shared';

import type { RecordSummary } from './record-types';
import { formatEditedAt, formatProgramDay, formatRecordDate, formatShortDate, kindLabel as labelForKind } from './record-labels';
import RecordKindTag from './RecordKindTag';

type Props = {
  record: RecordSummary;
  /** Karta dokununca detay açılır (21 · GNL-1.10-T3). */
  onPress?: (record: RecordSummary) => void;
};

// GNL-1.10 AC3: tarih, program günü, tür ve metnin ilk 140 karakteri.
// Görünürlük etiketi yok (GNL-1.8 AC3, PO revizyonu 6 Aralık).
// Görünüm tasarım dosyasından (Demo Tasarımı · Son ekranlar · Profil ve kayıtlarım): beyaz kart, hafif gölge,
// üstte tür etiketi, en fazla iki satır metin, altta küçük gri tarih satırı. Beğeni ve yorum sayıları onaylı
// kapsamda olmadığı için yok.
function RecordCard({ record, onPress }: Props) {
  const programDay = formatProgramDay(record.programDay);
  const kindLabel = labelForKind(record.kind);
  const edited = record.editedAt ? `Düzenlendi · ${formatEditedAt(record.editedAt)}` : null;
  const date = formatRecordDate(record.recordDate);

  return (
    <Pressable
      onPress={onPress ? () => onPress(record) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${date}, ${kindLabel} kaydı${edited ? `, ${edited}` : ''}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.tags}>
        <RecordKindTag kind={record.kind} />
      </View>

      <Text style={styles.body} numberOfLines={2}>
        {textPreview(record.body)}
      </Text>

      <View style={styles.meta}>
        <Text style={styles.metaText}>
          {formatShortDate(record.recordDate)}
          {programDay ? ` · ${programDay}` : ''}
        </Text>
        {/* 32 · GNL-1.12-T3 (AC4): düzenlenen kayıtta etiket ve son düzenleme zamanı. */}
        {edited ? <Text style={styles.metaText}>{edited}</Text> : null}
      </View>
    </Pressable>
  );
}

export default memo(RecordCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    // Tasarım: 0 5px 35px rgba(30,34,40,0.07)
    shadowColor: '#1E2228',
    shadowOpacity: 0.07,
    shadowRadius: 17,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#212121',
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: 2,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#60697B',
  },
});
