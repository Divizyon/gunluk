// 28 · GNL-2.9-T2 · "Yeniden aç" gerekçe penceresi. 35 · GNL-2.R3'ten beri talep detayının ⋯ menüsünden açılır;
// açık mı kapalı mı olduğuna çağıran karar verir.
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassButton from '../ui/glass/GlassButton';
import GlassField from '../ui/glass/GlassField';
import GlassView from '../ui/glass/GlassView';
import { isValidReason } from './request-outcome';

type Props = {
  visible: boolean;
  onCancel: () => void;
  // Yalnız geçerli (boş olmayan) gerekçeyle çağrılır.
  onSubmit: (reason: string) => void;
};

export default function ReopenReasonSheet({ visible, onCancel, onSubmit }: Props) {
  const [reason, setReason] = useState('');

  // Pencere kapanırken gerekçe temizlenir: bir sonraki açılış boş başlar.
  function cancel() {
    setReason('');
    onCancel();
  }

  function submit() {
    // Gerekçe boşken düğme zaten pasif; yine de gönderilmez (AC3).
    if (!isValidReason(reason)) return;
    setReason('');
    onSubmit(reason);
  }

  const reasonValid = isValidReason(reason);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={cancel} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={cancel} accessibilityLabel="Kapat">
          {/* İçerideki dokunuşlar perdeye geçip pencereyi kapatmasın. */}
          <Pressable style={styles.sheetWrap} onPress={() => undefined} accessibilityViewIsModal>
            <GlassView variant="clear" radius={28} style={styles.sheet}>
              <View style={styles.handle} />
              <Text style={styles.sheetTitle} accessibilityRole="header">
                Talebi yeniden aç
              </Text>
              <Text style={styles.sheetText}>
                Neden yeniden açıyorsun? Gerekçen talebin geçmişine kaydedilir.
              </Text>
              <GlassField
                value={reason}
                onChangeText={setReason}
                placeholder="Gerekçe (zorunlu)"
                multiline
                minHeight={96}
                autoFocus
                accessibilityLabel="Yeniden açma gerekçesi"
              />
              <GlassButton
                testID="reopen-submit"
                label="Yeniden aç"
                height={52}
                disabled={!reasonValid}
                onPress={submit}
              />
              <Pressable
                onPress={cancel}
                accessibilityRole="button"
                style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
              >
                <Text style={styles.cancelText}>Vazgeç</Text>
              </Pressable>
            </GlassView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(30,34,40,0.32)' },
  sheetWrap: { padding: 12, paddingBottom: 22 },
  sheet: { padding: 20, paddingTop: 12, gap: 12, backgroundColor: 'rgba(255,255,255,0.7)' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: RENK.kenar, marginBottom: 4 },
  sheetTitle: { fontFamily: FONT.bold, fontSize: 20, lineHeight: 26, color: RENK.metin },
  sheetText: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.ikincil },
  cancel: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: RENK.yuzey },
  cancelText: { fontFamily: FONT.bold, fontSize: 16, color: RENK.metin },
  pressed: { opacity: 0.8 },
});
