import { StyleSheet, Text } from 'react-native';

import { kindLabel } from './record-labels';

type Props = {
  /** gunluk.entry_kind değeri: work_done, experience, interaction, memory, learning. */
  kind: string;
};

// 24 · GNL-1.3-T3 (AC5): kaydın türü, kayıt kartında ve kayıt detayında aynı etiketle görünür.
// Renkler tasarım dosyasından (Demo Tasarımı · Son ekranlar, tür paleti; renk tek başına anlam taşımaz, ad da yazar).
// İkonlu hâli Şamil'in EntryKindBadge'i (#60): o dev'e girince bu bileşen onu kullanacak.
// Bilinmeyen bir türde değerin kendisi nötr renkte yazar. Ekran okuyucu etiketi "Tür: Deneyim" gibi okur.
const KIND_COLORS: Record<string, { background: string; color: string }> = {
  work_done: { background: '#EFEAFE', color: '#5B3FB8' },
  experience: { background: '#EEF3DD', color: '#4D5F14' },
  interaction: { background: '#FDE8F0', color: '#A1305E' },
  memory: { background: '#F7EAE3', color: '#8A4A2B' },
  learning: { background: '#E0F4F1', color: '#11695E' },
};
const UNKNOWN_KIND_COLORS = { background: '#EDEFF4', color: '#212121' };

export default function RecordKindTag({ kind }: Props) {
  const label = kindLabel(kind);
  const { background, color } = KIND_COLORS[kind] ?? UNKNOWN_KIND_COLORS;
  return (
    <Text style={[styles.tag, { backgroundColor: background, color }]} accessibilityLabel={`Tür: ${label}`}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
  },
});
