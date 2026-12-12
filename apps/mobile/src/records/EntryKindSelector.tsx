import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import Icon from '../ui/Icon';
import { CARD_SHADOW } from '../ui/card-shadow';
import { KIND_STYLES } from './EntryKindBadge';
import { kindLabel } from './record-labels';
import { RECORD_KINDS, type RecordKind } from './record-types';

type EntryKindSelectorProps = {
  /** Seçili tür; form her açılışta türsüz (null) başlar, önceden seçili tür yoktur. */
  value: RecordKind | null;
  onChange: (kind: RecordKind) => void;
};

/**
 * Kayıt türü seçimi (GNL-1.3-T2): beş tür tek seçimli açılan menüyle seçilir (AC1, AC3). Tasarım kuralları: seçim
 * sıralı çip düğmelerle değil, basınca açılan menüyle yapılır; menü düğmenin olduğu yerde açılır, her seçenekte
 * renkli ikon kutusu, ad ve seçiliyse onay işareti vardır.
 * Tür seçilmeden alanın altında "Tür seçin" yazar (AC2); türü değiştirmek metne dokunmaz (AC4).
 * Tek seçimli olduğu için seçenekler erişilebilirlikte radyodur; seçili seçeneğe yeniden dokunmak seçimi kaldırmaz,
 * yalnız menüyü kapatır.
 */
export default function EntryKindSelector({ value, onChange }: EntryKindSelectorProps) {
  const [open, setOpen] = useState(false);
  const selectedStyle = value === null ? null : KIND_STYLES[value];

  return (
    <View style={styles.root}>
      <Text style={styles.label}>Kayıt türü</Text>
      <Pressable
        testID="entry-kind-button"
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityLabel={`Kayıt türü, ${value === null ? 'seçilmedi' : kindLabel(value)}`}
        accessibilityHint={open ? 'Menüyü kapatır' : 'Tür menüsünü açar'}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.button, open && styles.buttonOpen, pressed && styles.pressed]}
      >
        <View style={[styles.dot, { backgroundColor: selectedStyle?.color ?? RENK.borderStrong }]} />
        <Text style={[styles.buttonText, value === null && styles.placeholder]} numberOfLines={1}>
          {value === null ? 'Tür seç' : kindLabel(value)}
        </Text>
        <View style={open && styles.chevronOpen}>
          <Icon name="chevron-down" color={RENK.ikincil} size={20} />
        </View>
      </Pressable>

      {open ? (
        <View testID="entry-kind-menu" accessibilityRole="radiogroup" accessibilityLabel="Kayıt türü" style={styles.menu}>
          {RECORD_KINDS.map((kind) => {
            const label = kindLabel(kind);
            const selected = kind === value;
            const { background, color, icon } = KIND_STYLES[kind];
            return (
              <Pressable
                key={kind}
                testID={`entry-kind-${kind}`}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ checked: selected }}
                onPress={() => {
                  onChange(kind);
                  setOpen(false);
                }}
                style={({ pressed }) => [styles.option, pressed && styles.pressed]}
              >
                <View style={[styles.iconBox, { backgroundColor: background }]}>
                  <Icon name={icon} color={color} size={15} bold />
                </View>
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
                {selected ? <Icon name="check" color={RENK.metin} size={18} bold /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {value === null ? (
        <Text testID="entry-kind-warning" style={styles.warning}>
          Tür seçin
        </Text>
      ) : null}
    </View>
  );
}

// Ölçüler tasarım kurallarından: tür seçici 52 yüksek, köşe 18; menü köşesi 22; seçenekte 28 px ikon kutusu.
// Etkileşimli sınır `borderStrong` (§10.3 #4); dokunma alanı 44'ün üstündedir (seçenek 48).
const styles = StyleSheet.create({
  root: { gap: 8 },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: RENK.metin,
  },
  button: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    backgroundColor: RENK.yuzey,
  },
  buttonOpen: { borderWidth: 2, borderColor: RENK.metin, paddingHorizontal: 15 },
  pressed: { opacity: 0.75 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  buttonText: { flex: 1, fontSize: 16, lineHeight: 22, fontWeight: '600', color: RENK.metin },
  placeholder: { color: RENK.ikincil, fontWeight: '400' },
  chevronOpen: { transform: [{ rotate: '180deg' }] },
  menu: {
    borderRadius: 22,
    paddingVertical: 6,
    backgroundColor: RENK.yuzey,
    ...CARD_SHADOW,
  },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '600', color: RENK.metin },
  optionTextSelected: { fontWeight: '700' },
  warning: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: RENK.hata,
  },
});
