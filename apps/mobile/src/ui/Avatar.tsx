import { StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';

type AvatarProps = {
  initials: string;
  size: number;
  /** Oturumdaki kişinin kendisi sarı, diğerleri yumuşak sarı (tasarım: "Akış", "Profil"). */
  own?: boolean;
};

/** Baş harfli daire avatar. Adın yanında göründüğü için ekran okuyucudan gizlenir. */
export default function Avatar({ initials, size, own = false }: AvatarProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: own ? RENK.vurgu : RENK.yumusak },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size >= 56 ? 20 : 12 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', flex: 0 },
  initials: { fontWeight: '700', color: RENK.metin },
});
