import { useCallback, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { squadIdentity } from '../feed/squad-identity';
import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import Icon from '../ui/Icon';
import ScreenHeader from '../ui/ScreenHeader';
import { fetchGreeting, greetingLine, istanbulHour } from './greeting-query';
import { useSectionData } from './today-refresh';
import TodaySection from './TodaySection';

/**
 * Bugün · selamlama (revizyon task 05): "Selam, Sueda." ve günün cümlesi; altında program günü, sprint ve ekip
 * küçük etiketler hâlinde. Program dışı günde gün numarası yerine "Program dışı gün" yazar.
 * Ekranın başlığı da budur: ayrı "Bugün" başlığı yok. Selamlama diğer ana sekmelerle aynı başlık bileşeniyle
 * (ScreenHeader, R · T-02) çizilir; zil ve profil ScreenHeader'ın kendisinden gelir, uzun adda başlık iki satıra iner.
 */
export default function GreetingSection({ today, right }: { today: string; right?: ReactNode }) {
  const load = useCallback(() => fetchGreeting(), []);
  const { data, failed, reload } = useSectionData(load);
  const hour = istanbulHour();
  const squad = squadIdentity(data?.squadName ?? null);

  return (
    <TodaySection testID="today-greeting" failed={failed && !data} onRetry={reload}>
      <View style={styles.wrap}>
        <ScreenHeader title={data?.firstName ? `Selam, ${data.firstName}.` : 'Selam.'} titleLines={2} right={right} />
        <Text style={styles.line}>{greetingLine(hour, today)}</Text>
        {data ? (
          <View style={styles.chips}>
            {data.programDayUnknown ? null : data.programDay !== null ? (
              <Chip testID="today-program-day" icon="calendar" label={`${data.programDay}. gün`} />
            ) : (
              <Chip testID="today-program-day" icon="calendar" label="Program dışı gün" muted />
            )}
            {data.sprintName ? <Chip testID="today-sprint" icon="flag" label={data.sprintName} /> : null}
            {data.squadName ? (
              <View testID="today-squad" style={[styles.chip, { backgroundColor: squad?.soft ?? RENK.bgMuted }]}>
                <View style={[styles.dot, { backgroundColor: squad?.color ?? RENK.pasifIkon }]} />
                <Text style={[styles.chipText, { color: squad?.color ?? RENK.metin }]} numberOfLines={1}>
                  {data.squadName}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </TodaySection>
  );
}

function Chip({ icon, label, muted, testID }: { icon: 'calendar' | 'flag'; label: string; muted?: boolean; testID: string }) {
  return (
    <View testID={testID} style={styles.chip}>
      <Icon name={icon} color={muted ? RENK.pasifIkon : RENK.metin} size={14} />
      <Text style={[styles.chipText, muted && styles.chipMuted]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  line: { fontFamily: FONT.medium, fontSize: 15, lineHeight: 20, color: RENK.ikincil },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 30,
    paddingHorizontal: 11,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.78)',
    maxWidth: '100%',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontFamily: FONT.semibold, fontSize: 13, color: RENK.metin },
  chipMuted: { color: RENK.ikincil },
});
