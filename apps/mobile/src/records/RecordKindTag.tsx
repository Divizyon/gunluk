import { StyleSheet, Text } from 'react-native';

import { kindLabel } from './record-labels';

type Props = {
  /** gunluk.entry_kind değeri: work_done, experience, interaction, memory, learning. */
  kind: string;
};

// 24 · GNL-1.3-T3 (AC5): kaydın türü, kayıt kartında ve kayıt detayında aynı etiketle görünür.
// Ad GNL-1.3'teki beş türden gelir (record-labels.ts); bilinmeyen bir türde değerin kendisi yazar.
// Ekran okuyucu etiketi "Tür: Deneyim" gibi okur.
export default function RecordKindTag({ kind }: Props) {
  const label = kindLabel(kind);
  return (
    <Text style={styles.tag} accessibilityLabel={`Tür: ${label}`}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  tag: {
    fontSize: 12,
    lineHeight: 16,
    color: '#1c1f24',
    backgroundColor: '#eef0f3',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
});
