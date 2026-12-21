import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import ProfileButton from '../profile/ProfileButton';
import Text from './AppText';

type ScreenHeaderProps = {
  title: string;
  /** Başlığın altındaki yardımcı satır (tarih, ay özeti). */
  subtitle?: string;
  /** Sağ üstteki eylemler (örn. önceki/sonraki ay). */
  right?: ReactNode;
  subtitleTestID?: string;
  /** Sağ üstte profil resmi düğmesi (10 · GNL-4.7-T1): Günlük, Topluluk ve Talepler başlıklarında. */
  profile?: boolean;
};

/** Ana ekran başlığı: 32/36, -0.03em (tasarım sistemi display), altında 13/16 yardımcı metin. */
export default function ScreenHeader({ title, subtitle, right, subtitleTestID, profile = false }: ScreenHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text testID={subtitleTestID} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {profile ? <ProfileButton /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  text: { flex: 1, minWidth: 0 },
  title: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.96,
    color: RENK.metin,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
    color: RENK.ikincil,
  },
});
