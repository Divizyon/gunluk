import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import { kindLabel } from './record-labels';
import { RECORD_KINDS, type RecordKind } from './record-types';

type EntryKindSelectorProps = {
  /** Seçili tür; form her açılışta türsüz (null) başlar, önceden seçili tür yoktur. */
  value: RecordKind | null;
  onChange: (kind: RecordKind) => void;
};

/**
 * Kayıt türü seçimi (GNL-1.3-T2): beş tür tek seçimli çip olarak gösterilir (AC1, AC3).
 * Tür seçilmeden alanın altında "Tür seçin" yazar (AC2); türü değiştirmek metne dokunmaz (AC4).
 * Tek seçimli olduğu için erişilebilirlikte radyo grubudur; seçili çipe yeniden dokunmak seçimi kaldırmaz.
 */
export default function EntryKindSelector({ value, onChange }: EntryKindSelectorProps) {
  return (
    <View style={styles.root}>
      <Text style={styles.label}>Kayıt türü</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Kayıt türü" style={styles.chips}>
        {RECORD_KINDS.map((kind) => {
          const label = kindLabel(kind);
          const selected = kind === value;
          return (
            <Pressable
              key={kind}
              testID={`entry-kind-${kind}`}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: selected }}
              hitSlop={{ top: 4, bottom: 4 }}
              onPress={() => onChange(kind)}
              style={({ pressed }) => [
                styles.chip,
                selected && styles.chipSelected,
                pressed && styles.chipPressed,
              ]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      {value === null ? (
        <Text testID="entry-kind-warning" style={styles.warning}>
          Tür seçin
        </Text>
      ) : null}
    </View>
  );
}

// Ölçüler tasarım dosyasından ("Yeni kayıt"): çip 36 yüksek, hap biçimi, yazı 13/600, seçili çip koyu dolgu.
// Dokunma alanı 44'e hitSlop ile tamamlanır (tasarım sistemi §7: görsel küçük olabilir, dokunma kabı 44).
// Etkileşimli sınır `borderStrong` (tasarım dosyasındaki açık gri sınır 1.4.11'i geçmiyor, §10.3 #4).
const styles = StyleSheet.create({
  root: { gap: 8 },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: RENK.metin,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    backgroundColor: RENK.yuzey,
  },
  chipSelected: {
    borderColor: RENK.metin,
    backgroundColor: RENK.metin,
  },
  chipPressed: { opacity: 0.75 },
  chipText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: RENK.metin,
  },
  chipTextSelected: { color: RENK.zemin },
  warning: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: RENK.hata,
  },
});
