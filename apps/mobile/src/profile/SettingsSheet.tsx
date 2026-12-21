import { BlurView } from 'expo-blur';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import Icon from '../ui/Icon';

type Props = {
  visible: boolean;
  email: string | null;
  onClose: () => void;
  onSignOut: () => void;
};

/**
 * Profil'in sağ üstündeki Ayarlar: alttan açılan panel. Hesap (e-posta) ve Çıkış yap. Arkadaki ekran hafifçe
 * bulanıklaşır; boşluğa dokununca kapanır.
 */
export default function SettingsSheet({ visible, email, onClose, onSignOut }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={18} tint="dark" style={StyleSheet.absoluteFill} />
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Ayarları kapat" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} accessibilityViewIsModal>
        <View style={styles.handle} />
        <Text style={styles.title} accessibilityRole="header">
          Ayarlar
        </Text>

        <Text style={styles.section}>{'Hesap'.toLocaleUpperCase('tr-TR')}</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Icon name="profile" color={RENK.pasifIkon} size={17} />
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>E-posta</Text>
              <Text style={styles.rowValue} numberOfLines={1}>
                {email ?? '—'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.group}>
          <Pressable
            testID="sign-out-button"
            onPress={onSignOut}
            accessibilityRole="button"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={[styles.rowIcon, styles.rowIconDanger]}>
              <Icon name="logout" color={RENK.hata} size={17} />
            </View>
            <Text style={styles.danger}>Çıkış yap</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: '#F4F5F8',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
  },
  handle: { alignSelf: 'center', width: 38, height: 5, borderRadius: 3, backgroundColor: 'rgba(33,33,33,0.18)', marginBottom: 6 },
  title: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, color: RENK.metin, marginBottom: 6, marginLeft: 4 },
  section: { fontFamily: FONT.bold, fontSize: 12, letterSpacing: 0.4, color: RENK.ikincil, marginLeft: 4 },
  group: { backgroundColor: RENK.yuzey, borderRadius: 18, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14 },
  pressed: { backgroundColor: '#F6F7FA' },
  rowIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: RENK.bgMuted, alignItems: 'center', justifyContent: 'center' },
  rowIconDanger: { backgroundColor: RENK.hataZemin },
  rowText: { flex: 1, gap: 1 },
  rowTitle: { fontFamily: FONT.semibold, fontSize: 15, color: RENK.metin },
  rowValue: { fontFamily: FONT.regular, fontSize: 13, color: RENK.ikincil },
  danger: { fontFamily: FONT.semibold, fontSize: 15, color: RENK.hata },
});
