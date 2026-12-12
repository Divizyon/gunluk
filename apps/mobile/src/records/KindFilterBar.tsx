import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { KIND_LABELS } from './record-labels';
import { RECORD_KINDS, type RecordKind } from './record-types';

type Props = {
  /** Seçili tür; null "Tümü" demektir. */
  selected: RecordKind | null;
  onSelect: (kind: RecordKind | null) => void;
};

const OPTIONS: { kind: RecordKind | null; label: string }[] = [
  { kind: null, label: 'Tümü' },
  ...RECORD_KINDS.map((kind) => ({ kind, label: KIND_LABELS[kind] })),
];

// 35 · GNL-1.11-T2 · Kayıtlarım tür filtre çubuğu (AC1): Tümü ve beş tür, varsayılan Tümü. Ekrana sığmazsa yatay kayar.
export default function KindFilterBar({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.bar}
      accessibilityRole="tablist"
    >
      {OPTIONS.map((option) => {
        const isSelected = option.kind === selected;
        return (
          <Pressable
            key={option.kind ?? 'all'}
            onPress={() => onSelect(option.kind)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.chip,
              isSelected && styles.chipSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik).
const MIN_TOUCH_SIZE = 44;

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 8,
  },
  chip: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#8C93A1',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    borderColor: '#1c1f24',
    backgroundColor: '#1c1f24',
  },
  pressed: {
    opacity: 0.7,
  },
  chipText: {
    fontSize: 15,
    color: '#1c1f24',
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
