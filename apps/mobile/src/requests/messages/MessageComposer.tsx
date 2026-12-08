import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { RENK } from '../../giris/tema';
import { isSendable, sendMessageWithoutAttachments, type SendFailure } from './send-message';

type Props = {
  requestId: string;
  // gunluk.request_statuses kodu (open, claimed, answered, closed, cancelled)
  status: string;
  // Mesaj yazıldı: liste yenilenir.
  onSent: () => void;
  // Sunucu talebin kapandığını ya da iptal edildiğini söyledi (42501): talep yeniden okunur, alan pasifleşir.
  onClosed?: () => void;
};

const FAILURE_MESSAGES: Record<SendFailure, string> = {
  offline: 'Mesaj gönderilemedi. Bağlantını kontrol edip tekrar dene.',
  rejected: 'Mesaj gönderilemedi. Tekrar dene.',
  closed: 'Mesaj gönderilemedi; talebin durumu değişmiş olabilir.',
};

/** Kapalı ya da iptal edilmiş talepte alanın neden pasif olduğu (AC5). Yazılabilir talepte null. */
function lockedReason(status: string): string | null {
  if (status === 'closed') return 'Bu talep kapandığı için mesaj yazılamıyor.';
  if (status === 'cancelled') return 'Bu talep iptal edildiği için mesaj yazılamıyor.';
  return null;
}

/**
 * Talep detayındaki mesaj yazma alanı (CU-z8r3fe9h4v). Boş ya da yalnız boşluktan oluşan metinde
 * "Gönder" pasif (AC1); gönderim sürerken de pasif, böylece aynı mesaj iki kez yazılmaz. Kapalı ve
 * iptal edilmiş talepte alan pasif ve nedeni yazar (AC5). Asıl korumayı veritabanı yapar.
 * Ek ekleme (AC4) yükleme kodu dev'e girince bağlanacak; o zamana kadar seçici çizilmez.
 */
export default function MessageComposer({ requestId, status, onSent, onClosed }: Props) {
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<SendFailure | null>(null);
  // State bir sonraki çizimde güncellenir; aynı anda gelen ikinci dokunuşu bu bayrak durdurur.
  const sendingRef = useRef(false);

  const reason = lockedReason(status);
  const locked = reason !== null;
  const canSend = !locked && !sending && isSendable(body);

  async function send() {
    if (sendingRef.current || !canSend) return;
    sendingRef.current = true;
    setSending(true);
    setFailure(null);
    const result = await sendMessageWithoutAttachments(requestId, body);
    sendingRef.current = false;
    setSending(false);
    if (result.ok) {
      setBody('');
      onSent();
      return;
    }
    // Metin korunur; kullanıcı tekrar deneyebilir.
    setFailure(result.failure);
    if (result.failure === 'closed') onClosed?.();
  }

  return (
    <View style={styles.container}>
      <TextInput
        value={body}
        onChangeText={(text) => {
          setBody(text);
          setFailure(null);
        }}
        placeholder="Mesaj yaz"
        placeholderTextColor={RENK.ikincil}
        multiline
        editable={!locked && !sending}
        accessibilityLabel="Mesaj"
        accessibilityState={{ disabled: locked || sending }}
        style={[styles.input, (locked || sending) && styles.dim]}
      />
      {reason !== null ? <Text style={styles.reason}>{reason}</Text> : null}
      {failure !== null ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {FAILURE_MESSAGES[failure]}
        </Text>
      ) : null}
      <Pressable
        onPress={() => void send()}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Gönder"
        accessibilityState={{ disabled: !canSend, busy: sending }}
        style={({ pressed }) => [styles.send, !canSend && styles.dim, pressed && styles.pressed]}
      >
        {sending ? (
          <ActivityIndicator color={RENK.metin} accessibilityLabel="Gönderiliyor" />
        ) : (
          <Text style={styles.sendText}>Gönder</Text>
        )}
      </Pressable>
    </View>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik; AttachmentPicker ile aynı değer).
const MIN_TOUCH_SIZE = 48;

const styles = StyleSheet.create({
  container: { gap: 8, marginTop: 12 },
  input: {
    minHeight: 88,
    maxHeight: 200,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    backgroundColor: RENK.yuzey,
    fontSize: 15,
    color: RENK.metin,
    textAlignVertical: 'top',
  },
  reason: { fontSize: 14, color: RENK.ikincil },
  error: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 14,
    color: RENK.hata,
    backgroundColor: RENK.hataZemin,
  },
  send: {
    minHeight: MIN_TOUCH_SIZE,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.vurgu,
  },
  sendText: { fontSize: 15, fontWeight: '700', color: RENK.metin },
  dim: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
