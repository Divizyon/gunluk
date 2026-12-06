import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { IkincilButon } from './GirisBilesenleri';
import { RENK } from './tema';

type Props = {
  gorunur: boolean;
  onOnayla: () => void;
  onVazgec: () => void;
};

// Tasarım: Giris-Cikis. Alttan açılan onay penceresi.
export default function CikisOnayi({ gorunur, onOnayla, onVazgec }: Props) {
  return (
    <Modal visible={gorunur} transparent animationType="slide" onRequestClose={onVazgec}>
      <Pressable style={styles.perde} onPress={onVazgec} accessibilityLabel="Kapat">
        {/* İçerideki dokunuşlar perdeye geçip pencereyi kapatmasın. */}
        <Pressable style={styles.pencere} onPress={() => undefined} accessibilityViewIsModal>
          <View style={styles.tutamak} />
          <Text style={styles.baslik} accessibilityRole="header">
            Çıkış yapmak istiyor musun?
          </Text>
          <Text style={styles.aciklama}>
            Tekrar girmek için e-postana yeni bir kod gelecek. Kayıtların silinmez.
          </Text>
          <Pressable
            onPress={onOnayla}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cikisButonu, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.cikisMetni}>Çıkış yap</Text>
          </Pressable>
          <IkincilButon baslik="Vazgeç" onPress={onVazgec} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  perde: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(33,33,33,0.45)',
  },
  pencere: {
    backgroundColor: RENK.zemin,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 10,
  },
  tutamak: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: RENK.kenar,
    marginBottom: 8,
  },
  baslik: {
    fontSize: 20,
    fontWeight: '700',
    color: RENK.metin,
  },
  aciklama: {
    marginBottom: 10,
    fontSize: 15,
    lineHeight: 22,
    color: RENK.ikincil,
  },
  cikisButonu: {
    height: 52,
    borderRadius: 999,
    backgroundColor: RENK.hata,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cikisMetni: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
