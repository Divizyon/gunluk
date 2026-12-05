import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { textPreview } from '@gunluk/shared';

import type { RecordSummary } from './record-types';
import {
  KIND_LABELS,
  VISIBILITY_LABELS,
  formatProgramDay,
  formatRecordDate,
} from './record-labels';

type Props = {
  record: RecordSummary;
  /** Karta dokununca detay açılır (21 · GNL-1.10-T3). */
  onPress?: (record: RecordSummary) => void;
};

// GNL-1.10 AC3: tarih, program günü, tür, görünürlük ve metnin ilk 140 karakteri.
function RecordCard({ record, onPress }: Props) {
  const programDay = formatProgramDay(record.programDay);
  const kindLabel = KIND_LABELS[record.kind];
  const visibilityLabel = VISIBILITY_LABELS[record.visibility];
  const date = formatRecordDate(record.recordDate);

  return (
    <Pressable
      onPress={onPress ? () => onPress(record) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${date}, ${kindLabel}, ${visibilityLabel} kaydı`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <Text style={styles.date}>{date}</Text>
        {programDay ? <Text style={styles.programDay}>{programDay}</Text> : null}
      </View>

      <View style={styles.tags}>
        <Text style={styles.tag}>{kindLabel}</Text>
        <Text style={[styles.tag, styles.visibility]}>{visibilityLabel}</Text>
      </View>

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
  visibility: {
    backgroundColor: '#e7eefc',
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    color: '#2b2f36',
  },
});
