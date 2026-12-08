import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type {
  FilterOption,
  MyRequestsFilterOptions,
  MyRequestsFilters,
} from './my-requests-filters';

type Props = {
  options: MyRequestsFilterOptions;
  value: MyRequestsFilters;
  onChange: (filters: MyRequestsFilters) => void;
};

// 31 · GNL-2.7-T1 · Taleplerim listesinin üstündeki durum ve tür filtresi.
// Her filtre yatay kayan bir seçenek satırı; ilk seçenek "Tümü" (varsayılan, AC1). Seçenekler tablodan gelir.
export default function MyRequestsFilterBar({ options, value, onChange }: Props) {
  return (
    <View style={styles.bar}>
      <FilterRow
        label="Durum"
        options={options.statuses}
        selected={value.status}
        onSelect={(status) => onChange({ ...value, status })}
      />
      <FilterRow
        label="Tür"
        options={options.types}
        selected={value.typeId}
        onSelect={(typeId) => onChange({ ...value, typeId })}
      />
    </View>
  );
}

function FilterRow({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: FilterOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
}) {
  const choices: { value: string | null; label: string }[] = [
    { value: null, label: 'Tümü' },
    ...options,
  ];

  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {choices.map((choice) => {
          const active = choice.value === selected;
          return (
            <Pressable
              key={choice.value ?? 'all'}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => onSelect(choice.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${label}: ${choice.label}`}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{choice.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const BLUE = '#1565c0';

// Dokunma alanı en az 44 px (erişilebilirlik).
const MIN_TOUCH_SIZE = 44;

const styles = StyleSheet.create({
  bar: { gap: 8, marginBottom: 4 },
  row: { gap: 4 },
  rowLabel: { fontSize: 13, fontWeight: '600', color: '#555' },
  chips: { gap: 8, paddingRight: 8 },
  chip: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 22,
    backgroundColor: '#fff',
  },
  chipActive: { borderColor: BLUE, backgroundColor: '#e3f2fd' },
  chipText: { fontSize: 14, color: '#333' },
  chipTextActive: { color: BLUE, fontWeight: '700' },
});
