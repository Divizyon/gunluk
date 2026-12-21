import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';

import { KIND_LABELS } from '../records/record-labels';
import type { PickableKind } from '../records/record-types';

// Topluluk filtre çubuğu (revizyon task 16). Aynı anda tek filtre; "Tümü" varsayılan. Sueda'nın 20 Aralık kararı:
// Squad'ım / Deneyim / Etkinlik yerine üç kayıt türü. Her tür, eski değerleriyle birlikte grubunu süzer
// (Öğrenme → Deneyim ve öğrenme, Anı → Etkileşim ve anı). Çipler ikonsuz; sığmayan satır yana kayar.

export type CommunityFilter = 'all' | PickableKind;

const FILTERS: { value: CommunityFilter; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'experience', label: KIND_LABELS.experience },
  { value: 'work_done', label: KIND_LABELS.work_done },
  { value: 'interaction', label: KIND_LABELS.interaction },
];

type Props = {
  value: CommunityFilter;
  onChange: (next: CommunityFilter) => void;
};

export default function CommunityFilterBar({ value, onChange }: Props) {
  // Satırın sağı soluk ve kesik kalabiliyor: seçilen çip görünür olsun diye satır onun başına kayar.
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Partial<Record<CommunityFilter, number>>>({});
  useEffect(() => {
    const x = offsets.current[value] ?? 0;
    scrollRef.current?.scrollTo({ x: Math.max(0, x - 16), animated: true });
  }, [value]);
  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}
      accessibilityRole="radiogroup"
      accessibilityLabel="Paylaşımları süz"
    >
      {FILTERS.map((filter) => {
        const active = filter.value === value;
        return (
          <Pressable
            key={filter.value}
            testID={`community-filter-${filter.value}`}
            onPress={() => onChange(filter.value)}
            onLayout={(event) => {
              offsets.current[filter.value] = event.nativeEvent.layout.x;
            }}
            accessibilityRole="radio"
            accessibilityLabel={filter.value === 'all' ? 'Tüm paylaşımlar' : filter.label}
            accessibilityState={{ checked: active }}
            style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{filter.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  row: { gap: 6, paddingLeft: 16, paddingRight: 8, paddingVertical: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(17,24,39,0.08)',
  },
  chipActive: { backgroundColor: RENK.metin, borderColor: RENK.metin },
  label: { fontFamily: FONT.semibold, fontSize: 14, color: RENK.ikincil },
  labelActive: { color: '#FFFFFF', fontFamily: FONT.bold },
  pressed: { opacity: 0.7 },
});
