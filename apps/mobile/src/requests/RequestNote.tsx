import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import type { NoteSelection } from './messages/latest-note';
import { fetchLatestNote, type RequestNote as Note } from './messages/request-messages-query';
import { formatDateTime } from './resolutions-query';
import { useRequestChanges } from './use-request-changes';

type Props = {
  requestId: string;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; selection: NoteSelection<Note> };

/**
 * Talep detayındaki "Sorumlunun notu" (CU-z8r3fee5bw): talep sahibi dışındaki birinin yazdığı, çözüm olarak
 * işaretlenmemiş son mesaj; yazan ve zamanıyla. Seçim kuralı messages/latest-note.ts'te.
 * - Not da çözüm de yoksa "Henüz yanıt yok".
 * - Yalnız çözüm varsa kart çizilmez; çözüm durum kutusundaki Çözüm bölümünde (RequestResolutions).
 * - Ekran her öne geldiğinde ve ekran açıkken yeni mesaj ya da çözüm işareti gelince sessizce yeniden okunur.
 * Kimin göreceğine RLS (can_see_request) karar verir; burada isOwner kontrolü yok.
 */
export default function RequestNote({ requestId }: Props) {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  // Odak, anlık güncelleme ve "Tekrar dene" aynı sırayı kullanır: geç dönen eski cevap yenisinin üstüne yazmaz.
  const seqRef = useRef(0);

  const load = useCallback(() => {
    const seq = ++seqRef.current;
    fetchLatestNote(requestId).then(
      (selection) => {
        if (seq === seqRef.current) setLoadState({ status: 'ready', selection });
      },
      (error: unknown) => {
        // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
        console.error('Sorumlunun notu okunamadı', error);
        if (seq !== seqRef.current) return;
        // Sessiz yenileme başarısızsa son okunan not ekranda kalır; hata yalnız ilk okumada ve yeniden denemede görünür.
        setLoadState((prev) => (prev.status === 'ready' ? prev : { status: 'error' }));
      },
    );
  }, [requestId]);

  // Ekran her öne geldiğinde (ilk açılış dahil) yeniden okunur. Odak kaybında cevap yok sayılır.
  useFocusEffect(
    useCallback(() => {
      load();
      return () => {
        seqRef.current += 1;
      };
    }, [load]),
  );

  // Anlık güncelleme: panelden yeni not yazılınca ya da çözüm işareti değişince.
  useRequestChanges(`request_id=eq.${requestId}`, load, 'request_messages');

  function retry() {
    setLoadState({ status: 'loading' });
    load();
  }

  if (loadState.status === 'ready' && loadState.selection.kind === 'resolution-only') {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.heading} accessibilityRole="header">
        Sorumlunun notu
      </Text>
      {loadState.status === 'loading' ? (
        <ActivityIndicator color={RENK.metin} accessibilityLabel="Not yükleniyor" style={styles.loading} />
      ) : loadState.status === 'error' ? (
        <View style={styles.errorBox}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            Not yüklenemedi.
          </Text>
          <Pressable
            onPress={retry}
            accessibilityRole="button"
            accessibilityLabel="Tekrar dene"
            style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      ) : loadState.selection.kind === 'note' ? (
        <View style={styles.item}>
          <Text style={styles.meta}>
            <Text style={styles.name}>{loadState.selection.message.senderName}</Text>
            {` · ${loadState.selection.message.roleLabel} · ${formatDateTime(loadState.selection.message.createdAt)}`}
          </Text>
          <Text style={styles.body}>{loadState.selection.message.body}</Text>
        </View>
      ) : (
        <Text style={styles.empty}>Henüz yanıt yok</Text>
      )}
    </View>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik).
const MIN_TOUCH_SIZE = 44;

// Kart RequestDetail'deki styles.card ile aynı; başlık Ekler kartındaki gibi.
const styles = StyleSheet.create({
  card: { padding: 16, gap: 10, borderRadius: 22, backgroundColor: RENK.yuzey },
  heading: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: RENK.ikincil },
  loading: { alignSelf: 'flex-start' },
  item: { gap: 4 },
  meta: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  name: { fontFamily: FONT.semibold, color: RENK.metin },
  body: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.metin },
  empty: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: RENK.ikincil },
  errorBox: { gap: 6 },
  errorText: { fontFamily: FONT.semibold, fontSize: 14, color: RENK.hata },
  retry: { alignSelf: 'flex-start', minHeight: MIN_TOUCH_SIZE, justifyContent: 'center' },
  retryText: { fontFamily: FONT.bold, fontSize: 15, color: RENK.metin },
  pressed: { opacity: 0.6 },
});
