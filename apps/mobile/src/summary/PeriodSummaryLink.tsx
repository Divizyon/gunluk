import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { supabase } from '../lib/supabase';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import { buildPeriods } from './period-options';
import { fetchStartedSprints, rangeParams, todayIstanbul } from './period-summary-query';

type LinkInfo = { periodName: string; entryCount: number };

/** Varsayılan dönemin (bu sprint) adı ve kayıt sayısı: kartın alt satırı ("Sprint 3 · 14 kayıt"). */
async function fetchLinkInfo(): Promise<LinkInfo> {
  const today = todayIstanbul();
  const period = buildPeriods(await fetchStartedSprints(today), today)[0];
  const { data, error } = await supabase.schema('gunluk').rpc('my_period_summary', rangeParams(period));
  if (error) throw error;
  const rows = (data ?? []) as { entry_count: number }[];
  return { periodName: period.name, entryCount: rows.reduce((sum, row) => sum + row.entry_count, 0) };
}

/**
 * 03 · GNL-9.1-T2: Profil'deki "Kazanım özeti" kartı (tasarım GNL-9/10-T0). Dokununca Kazanım özeti açılır.
 * Alt satır okunamazsa kart yine görünür, yalnız başlıkla (hata kaydedilir). "N öne çıkan" 05 · GNL-9.2-T2'de eklenecek.
 */
type Accent = { color: string; soft: string };
const DEFAULT_ACCENT: Accent = { color: RENK.turuncuKoyu, soft: RENK.yumusak };

export default function PeriodSummaryLink({ accent = DEFAULT_ACCENT }: { accent?: Accent }) {
  const { data, reload } = useAsyncData(fetchLinkInfo);
  useReloadOnFocus(reload);
  const subtitle = data ? `${data.periodName} · ${data.entryCount} kayıt` : null;

  return (
    <Pressable
      testID="profile-period-summary"
      onPress={() => router.push('/period-summary')}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `Kazanım özeti, ${subtitle}` : 'Kazanım özeti'}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <GlassView variant="flat" radius={28} style={styles.card}>
        {/* Sol: ekranın vurgu renginde (Profil'de squad rengi) yumuşak ikon kutusu. */}
        <View style={[styles.iconBox, { backgroundColor: accent.soft }]}>
          <Icon name="star" color={accent.color} size={24} bold />
        </View>
        <View style={styles.text}>
          <Text style={styles.eyebrow}>{data ? data.periodName.toLocaleUpperCase('tr-TR') : 'BU DÖNEM'}</Text>
          <Text style={styles.title}>Kazanım özeti</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {data ? `${data.entryCount} kayıttan öğrendiklerin ve öne çıkanların` : 'Bu dönem neler kazandığına bak'}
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
  eyebrow: { fontFamily: FONT.semibold, fontSize: 11, letterSpacing: 0.6, color: RENK.ikincil },
  title: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  subtitle: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
});
