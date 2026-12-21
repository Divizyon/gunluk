import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import GlassButton from '../ui/glass/GlassButton';
import Icon from '../ui/Icon';
import StackScene from '../ui/StackScene';
import MyRequestsPanel from './MyRequestsPanel';

/**
 * Talep ve Geri Bildirimler (revizyon task 20): Profil'den açılan yığın ekranı. Talepler artık alt barda değil.
 * İçerik eskisiyle aynı (MyRequestsPanel: başlık, arama, filtreler, liste); yalnız üstte Profil'e dönen geri düğmesi var.
 * Alt bar bu ekranda olmadığı için "Yeni talep" üst çubuğun sağında.
 */
export default function RequestsPageScreen() {
  return (
    <StackScene>
      <View style={styles.screen}>
        <View style={styles.topRow}>
          <GlassButton
            testID="requests-back"
            variant="clear"
            height={44}
            accessibilityLabel="Profil'e dön"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
            icon={<Icon name="chevron-left" color={RENK.metin} size={20} />}
            style={styles.back}
          />
          {/* Alt bar olmadığı için ana eylem, öbür yığın ekranlarındaki gibi üst çubuğun sağında. */}
          <GlassButton
            testID="create-request-button"
            label="Yeni talep"
            accessibilityLabel="Talep oluştur"
            onPress={() => router.push('/requests/new')}
            icon={<Icon name="plus" color={RENK.turuncuUstu} size={16} bold />}
          />
        </View>
        <MyRequestsPanel />
      </View>
    </StackScene>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 4 },
  back: { width: 44, paddingHorizontal: 0 },
});
