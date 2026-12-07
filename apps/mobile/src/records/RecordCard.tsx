import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { textPreview } from '@gunluk/shared';

import type { RecordSummary } from './record-types';
import {
  OFF_PROGRAM_LABEL,
  formatEditedAt,
  formatProgramDay,
  formatRecordDate,
  kindLabel as labelForKind,
} from './record-labels';

type Props = {
  record: RecordSummary;
  /** Karta dokununca detay açılır (21 · GNL-1.10-T3). */
  onPress?: (record: RecordSummary) => void;
};

// GNL-1.10 AC3: tarih, program günü, tür ve metnin ilk 140 karakteri.
// 23 · GNL-1.2-T4 (AC4): program dışı günde kayıtta "Program dışı gün" etiketi görünür.
// Görünürlük etiketi yok (GNL-1.8 AC3, PO revizyonu 6 Aralık).
function RecordCard({ record, onPress }: Props) {
  const programDay = formatProgramDay(record.programDay);
  const kindLabel = labelForKind(record.kind);
  const edited = record.editedAt ? `Düzenlendi · ${formatEditedAt(record.editedAt)}` : null;
  const date = formatRecordDate(record.recordDate);

  return (
    <Pressable
      onPress={onPress ? () => onPress(record) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${date}, ${kindLabel} kaydı${record.isOffProgram ? `, ${OFF_PROGRAM_LABEL}` : ''}${edited ? `, ${edited}` : ''}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <Text style={styles.date}>{date}</Text>
        {programDay ? <Text style={styles.programDay}>{programDay}</Text> : null}
      </View>

      <View style={styles.tags}>
        <Text style={styles.tag}>{kindLabel}</Text>
        {record.isOffProgram ? <Text style={[styles.tag, styles.offProgramTag]}>{OFF_PROGRAM_LABEL}</Text> : null}
      </View>

      {/* 32 · GNL-1.12-T3 (AC4): düzenlenen kayıtta etiket ve son düzenleme zamanı. */}
      {edited ? <Text style={styles.edited}>{edited}</Text> : null}

      <Text style={styles.body}>{textPreview(record.body)}</Text>
    </Pressable>
  );
}

export default memo(RecordCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d9dce1',
    padding: 16,
    gap: 10,
  },
  pressed: {
    opacity: 0.7,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1c1f24',
  },
  programDay: {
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
  edited: {
    fontSize: 13,
    color: '#5b6270',
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    color: '#2b2f36',
  },
});
