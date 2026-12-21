import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { istanbulTimeOf } from '../lib/istanbul-time';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { KIND_STYLES } from '../records/EntryKindBadge';
import { kindGroupOf } from '../records/record-types';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import { loadTodayGains, onGainsChange } from './gains-store';
import { useSectionData } from './today-refresh';
import TodaySection from './TodaySection';

/**
 * Bugün · günün kazanımları (revizyon task 10, yerel prototip). Bugün eklenen kazanımlar liste hâlinde; yoksa davet eden
 * kısa bir boş durum. "Tümü" Profil'deki Kazanımlar sayfasını açar (task 22).
 */
export default function GainsSection({ canRecord }: { canRecord: boolean }) {
  const load = useCallback(() => loadTodayGains(), []);
  const { data, failed, loading, reload } = useSectionData(load);
  useReloadOnFocus(reload);
  useEffect(() => onGainsChange(reload), [reload]);

  const gains = data ?? [];
  return (
    <TodaySection
      testID="today-gains"
      title="Günün kazanımları"
      action={{ label: 'Tümü', onPress: () => router.push('/gains') }}
      loading={loading && !data}
      failed={failed && !data}
      onRetry={reload}
    >
      {data ? (
        <GlassView variant="clear" radius={22} style={styles.card}>
          {gains.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Icon name="star" color={KIND_STYLES.experience.color} size={18} bold />
              </View>
              <View style={styles.emptyTexts}>
                <Text style={styles.emptyTitle}>Bugün ne kazandın?</Text>
                <Text style={styles.emptyBody}>Kaydına tek satır eklersen burada birikir.</Text>
              </View>
              {canRecord ? (
                <Pressable
                  testID="today-gains-record"
                  onPress={() => router.push('/create-record')}
                  accessibilityRole="button"
                  accessibilityLabel="Kayıt bırak"
                  hitSlop={8}
                  style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
                >
                  <Icon name="plus" color={RENK.turuncuKoyu} size={16} bold />
                </Pressable>
              ) : null}
            </View>
          ) : (
            gains.map((gain, index) => {
              const tone = KIND_STYLES[kindGroupOf(gain.kind ?? 'experience')];
              return (
                <View key={gain.id} style={[styles.row, index > 0 && styles.divider]}>
                  <View style={[styles.dot, { backgroundColor: tone.background }]}>
                    <Icon name="star" color={tone.color} size={13} bold />
                  </View>
                  <Text style={styles.text}>{gain.text}</Text>
                  <Text style={styles.time}>{istanbulTimeOf(gain.createdAt)}</Text>
                </View>
              );
            })
          )}
        </GlassView>
      ) : null}
    </TodaySection>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 16, paddingVertical: 6 },
  empty: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  emptyIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: KIND_STYLES.experience.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTexts: { flex: 1, gap: 2 },
  emptyTitle: { fontFamily: FONT.semibold, fontSize: 15, color: RENK.metin },
  emptyBody: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  emptyButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: RENK.yumusak,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(17,24,39,0.12)' },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, fontFamily: FONT.medium, fontSize: 15, lineHeight: 21, color: RENK.metin },
  time: { fontFamily: FONT.medium, fontSize: 12, color: RENK.ikincil, marginTop: 2 },
  pressed: { opacity: 0.6 },
});
