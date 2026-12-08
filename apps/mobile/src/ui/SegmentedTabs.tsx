import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';

type SegmentedTabsProps<Key extends string> = {
  items: readonly { key: Key; label: string }[];
  value: Key;
  onChange: (key: Key) => void;
  /** Ekran okuyucu için grubun adı, örn. "Kayıtlar". */
  label: string;
};

/**
 * Segment (tasarım sistemi §5.5): hap biçimli iz, seçili sekme beyaz ve gölgeli. role="tablist" + selected durumu.
 * Sekme yüksekliği 44 (dokunma tabanı).
 */
export default function SegmentedTabs<Key extends string>({
  items,
  value,
  onChange,
  label,
}: SegmentedTabsProps<Key>) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.track}>
      {items.map((item) => {
        const active = item.key === value;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={[styles.tab, active && styles.tabActive]}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: RENK.bgMuted,
    borderRadius: 999,
  },
  tab: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  tabActive: {
    backgroundColor: RENK.yuzey,
    shadowColor: '#1E2228',
    shadowOpacity: 0.12,
    shadowRadius: 1.5,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: RENK.ikincil,
  },
  tabTextActive: {
    fontWeight: '700',
    color: RENK.metin,
  },
});
