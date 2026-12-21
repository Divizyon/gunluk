import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Profil kartının kapağı (Tasarım sistemi v1: gradyan yıkama ve desen yok; zemin zaten noktalı).
 * Avatarın ortasına kadar inen, squad'ın açık tonunda düz bir kapak; bant ve çizgi yok
 * (Sueda'nın 20 Aralık seçimi).
 */
export default function ProfileCover({
  soft,
  height,
  style,
}: {
  soft: string;
  height: number;
  style?: StyleProp<ViewStyle>;
}) {
  return <View pointerEvents="none" style={[styles.cover, { height, backgroundColor: soft }, style]} />;
}

const styles = StyleSheet.create({
  cover: { position: 'absolute', top: 0, left: 0, right: 0 },
});
