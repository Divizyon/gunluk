import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { fetchRequestCounts } from '../requests/my-requests-query';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import { CARD_SHADOW } from '../ui/card-shadow';
import Icon, { type IconName } from '../ui/Icon';

type CardProps = {
  testID: string;
  icon: IconName;
  title: string;
  subtitle: string | null;
  /** Verilmezse kart dokunulamaz ("Yakında"). */
  onPress?: () => void;
};

function ProfileCard({ testID, icon, title, subtitle, onPress }: CardProps) {
  const disabled = !onPress;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.card, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <View style={styles.iconBox}>
        <Icon name={icon} color={RENK.gunlukVurgu} size={20} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {disabled ? null : <Icon name="chevron-right" color={RENK.metin} size={20} />}
    </Pressable>
  );
}

/** "Talep ve Geri Bildirimler": alt satırda gerçek bekleyen (Kapandı olmayan) talep sayısı; Talepler sekmesini açar. */
export function RequestsCard() {
  const { data, reload } = useAsyncData(fetchRequestCounts);
  useReloadOnFocus(reload);
  const subtitle = data ? (data.open === 0 ? 'Bekleyen talep yok' : `${data.open} bekleyen talep`) : null;
  // Profil sekmelerin üstünde açıldığı için önce geri dönülür, sonra Talepler sekmesi seçilir.
  return (
    <ProfileCard
      testID="profile-requests-card"
      icon="requests"
      title="Talep ve Geri Bildirimler"
      subtitle={subtitle}
      onPress={() => router.dismissTo('/my-requests')}
    />
  );
}

/** "Kazanımlar": ekranı henüz yok (İstatistiklerim ve Öne çıkar PR'ları merge olunca bağlanacak); dokunulamaz. */
export function AchievementsCard() {
  return <ProfileCard testID="profile-achievements-card" icon="flag" title="Kazanımlar" subtitle="Yakında" />;
}

const styles = StyleSheet.create({
  card: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 18, backgroundColor: RENK.yuzey, ...CARD_SHADOW },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.7 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: RENK.yumusak },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  subtitle: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 19, color: RENK.ikincil },
});
