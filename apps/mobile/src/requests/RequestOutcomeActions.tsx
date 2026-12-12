// 28 · GNL-2.9-T2 · Talep detayında "Çözüldü, kapat" ve "Yeniden aç".
// Hangi düğmenin görüneceğine çağıran karar verir (request-outcome.ts → outcomeActions).
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { IkincilButon } from '../giris/GirisBilesenleri';
import { RENK } from '../giris/tema';
import { isValidReason } from './request-outcome';

type Props = {
  canClose: boolean;
  canReopen: boolean;
  // İstek sürerken düğmeler pasif olur; iki kez basılamaz.
  busy: boolean;
  onClose: () => void;
  onReopen: (reason: string) => void;
};

export default function RequestOutcomeActions({
  canClose,
  canReopen,
  busy,
  onClose,
  onReopen,
}: Props) {
  const [reasonOpen, setReasonOpen] = useState(false);
  const [reason, setReason] = useState('');

  if (!canClose && !canReopen) {
    return null;
  }

  function askCloseConfirmation() {
    Alert.alert('Talebi kapat', 'Sorunun çözüldü mü? Talep "Kapandı" olur.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çözüldü, kapat', onPress: onClose },
    ]);
  }

  function openReason() {
    setReason('');
    setReasonOpen(true);
  }

  function closeReason() {
    setReasonOpen(false);
  }

  function submitReason() {
    // Gerekçe boşken düğme zaten pasif; yine de gönderilmez (AC3).
    if (!isValidReason(reason)) return;
    setReasonOpen(false);
    onReopen(reason);
  }

  const reasonValid = isValidReason(reason);

  return (
    <View style={styles.container}>
      {canClose && (
        <ActionButton
          title={busy ? 'Kaydediliyor…' : 'Çözüldü, kapat'}
          onPress={askCloseConfirmation}
          busy={busy}
          primary
        />
      )}
      {canReopen && (
        <ActionButton
          title={busy ? 'Kaydediliyor…' : 'Yeniden aç'}
          onPress={openReason}
          busy={busy}
        />
      )}

      <Modal visible={reasonOpen} transparent animationType="slide" onRequestClose={closeReason}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.backdrop} onPress={closeReason} accessibilityLabel="Kapat">
            {/* İçerideki dokunuşlar perdeye geçip pencereyi kapatmasın. */}
            <Pressable style={styles.sheet} onPress={() => undefined} accessibilityViewIsModal>
              <View style={styles.handle} />
              <Text style={styles.sheetTitle} accessibilityRole="header">
                Talebi yeniden aç
              </Text>
              <Text style={styles.sheetText}>
                Neden yeniden açıyorsun? Gerekçen talebin geçmişine kaydedilir.
              </Text>
              <TextInput
                style={styles.input}
                value={reason}
                onChangeText={setReason}
                placeholder="Gerekçe (zorunlu)"
                placeholderTextColor={RENK.ikincil}
                multiline
                autoFocus
                accessibilityLabel="Yeniden açma gerekçesi"
              />
              <Pressable
                onPress={submitReason}
                disabled={!reasonValid}
                accessibilityRole="button"
                accessibilityState={{ disabled: !reasonValid }}
                style={({ pressed }) => [
                  styles.submit,
                  !reasonValid && styles.disabled,
                  pressed && reasonValid && styles.pressed,
                ]}
              >
                <Text style={styles.submitText}>Yeniden aç</Text>
              </Pressable>
              <IkincilButon baslik="Vazgeç" onPress={closeReason} />
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function ActionButton({
  title,
  onPress,
  busy,
  primary = false,
}: {
  title: string;
  onPress: () => void;
  busy: boolean;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: busy, busy }}
      style={({ pressed }) => [
        styles.action,
        primary ? styles.actionPrimary : styles.actionSecondary,
        busy && styles.disabled,
        pressed && !busy && styles.pressed,
      ]}
    >
      <Text style={primary ? styles.actionPrimaryText : styles.actionSecondaryText}>{title}</Text>
    </Pressable>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik).
const MIN_TOUCH_SIZE = 44;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { marginTop: 24, gap: 10 },
  action: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  actionPrimary: { backgroundColor: RENK.vurgu },
  actionSecondary: { borderWidth: 1, borderColor: RENK.borderStrong },
  actionPrimaryText: { fontSize: 15, fontWeight: '700', color: RENK.metin },
  actionSecondaryText: { fontSize: 15, fontWeight: '600', color: RENK.metin },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(33,33,33,0.45)',
  },
  sheet: {
    backgroundColor: RENK.zemin,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: RENK.kenar,
    marginBottom: 8,
  },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: RENK.metin },
  sheetText: { fontSize: 15, lineHeight: 22, color: RENK.ikincil },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: RENK.metin,
    textAlignVertical: 'top',
  },
  submit: {
    height: 52,
    borderRadius: 999,
    backgroundColor: RENK.vurgu,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { fontSize: 16, fontWeight: '700', color: RENK.metin },
});
