import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { KIND_STYLES } from '../records/EntryKindBadge';
import { FONT } from '../theme/fonts';
import { loadAllGains, onGainsChange } from '../today/gains-store';
import Text from '../ui/AppText';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';

/**
 * Profil'deki "Kazanımlar" kartı (revizyon task 22): kaç kazanım olduğu ve en son yazılanın ilk satırı.
 * Dokununca bütün kazanımlar açılır.
 */
export default function GainsLink() {
  const { data, reload } = useAsyncData(loadAllGains);
  useReloadOnFocus(reload);
  useEffect(() => onGainsChange(reload), [reload]);
  const latest = data?.[0] ?? null;
  const subtitle = data === null ? 'Kayıtlarından öğrendiklerin' : latest ? `“${latest.text}”` : 'Henüz kazanım yok';

  return (
    <Pressable
      testID="profile-gains"
      onPress={() => router.push('/gains')}
      accessibilityRole="button"
      accessibilityLabel={`Kazanımlar${data ? `, ${data.length} kazanım` : ''}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <GlassView variant="flat" radius={28} style={styles.card}>
        <View style={[styles.iconBox, { backgroundColor: KIND_STYLES.experience.background }]}>
          <Icon name="star" color={KIND_STYLES.experience.color} size={22} bold />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>Kazanımlar{data && data.length > 0 ? <Text style={styles.count}>{`  ${data.length}`}</Text> : null}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Icon name="chevron-right" color={RENK.ikincil} size={20} />
      </GlassView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  count: { fontFamily: FONT.semibold, fontSize: 15, color: RENK.ikincil },
  subtitle: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
});
