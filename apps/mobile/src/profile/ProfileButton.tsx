import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import Avatar from '../ui/Avatar';
import { fetchOwnAvatar } from './profile-query';

const SIZE = 48;

/**
 * 10 · GNL-4.7-T1 (revize 20 Aralık): Profil alt menüde değil, ana ekranların sağ üstündeki profil resminden açılır.
 * Resim yoksa adın baş harfleri. Resim okunamazsa düğme yine görünür ("?"), Profil açılabilir.
 */
export default function ProfileButton() {
  const { data, reload } = useAsyncData(fetchOwnAvatar);
  useReloadOnFocus(reload);
  return (
    <Pressable
      testID="profile-button"
      onPress={() => router.push('/profile')}
      accessibilityRole="button"
      accessibilityLabel="Profil"
      hitSlop={4}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Avatar initials={data?.initials ?? '?'} uri={data?.uri} size={SIZE} own />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2, borderColor: RENK.yuzey, flexShrink: 0 },
  pressed: { opacity: 0.7 },
});
