import { StyleSheet, Text, View } from 'react-native';

import Icon, { type IconName } from '../ui/Icon';
import { ENTRY_KINDS, type EntryKind } from './record-kinds';

// Kayıt türü renkleri ve ikonları (tasarım sistemi §4.4). Tür paleti durum paletinden ayrıdır;
// renk tek başına anlam taşımaz: her tür ikon + metinle gösterilir.
const KIND_STYLES: Record<EntryKind, { background: string; color: string; icon: IconName }> = {
  work_done: { background: '#EFEAFE', color: '#5B3FB8', icon: 'check' },
  learning: { background: '#E0F4F1', color: '#11695E', icon: 'book' },
  interaction: { background: '#FDE8F0', color: '#A1305E', icon: 'chat' },
  experience: { background: '#EEF3DD', color: '#4D5F14', icon: 'star' },
  memory: { background: '#F7EAE3', color: '#8A4A2B', icon: 'flag' },
};

const KIND_LABELS = Object.fromEntries(ENTRY_KINDS.map(({ value, label }) => [value, label])) as Record<
  EntryKind,
  string
>;

type EntryKindBadgeProps = {
  kind: EntryKind;
};

/** Kayıt türü etiketi (24 · GNL-1.3-T3): ikon + tür adı, türe özel zemin ve yazı rengiyle. */
export default function EntryKindBadge({ kind }: EntryKindBadgeProps) {
  const { background, color, icon } = KIND_STYLES[kind];
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Icon name={icon} color={color} size={13} bold />
      <Text style={[styles.label, { color }]}>{KIND_LABELS[kind]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingVertical: 4,
    paddingLeft: 8,
    paddingRight: 10,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
});
