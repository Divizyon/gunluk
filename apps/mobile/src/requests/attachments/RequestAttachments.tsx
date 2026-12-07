import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../../giris/tema';
import { formatFileSize, isImageMimeType } from './attachment-format';
import {
  createAttachmentUrl,
  createAttachmentUrls,
  fetchRequestAttachments,
  type RequestAttachment,
} from './request-attachments-query';

type Props = {
  requestId: string;
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; attachments: RequestAttachment[]; imageUrls: Map<string, string> };

/**
 * Talep detayındaki "Ekler" bölümü (GNL-2.2-T4). Görsel ek önizlemeyle görünür ve dokununca tam
 * ekran açılır; diğer dosyalar telefonun kendi görüntüleyicisinde açılır. Talebin eki yoksa hiçbir
 * şey çizmez. Talep detayı ekranı (GNL-2.6-T3) gelince bu bileşen oraya `requestId` ile konur.
 * Yetkisi olmayan kişiye veritabanı satır da imzalı adres de vermez; arayüz yalnızca hatayı gösterir.
 */
export default function RequestAttachments({ requestId }: Props) {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  // Her artışta ekler yeniden istenir ("Tekrar dene").
  const [attempt, setAttempt] = useState(0);
  const [openImage, setOpenImage] = useState<RequestAttachment | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  useEffect(() => {
    // Ekran kapandıysa ya da yeni istek başladıysa eski cevap yok sayılır.
    let stale = false;
    (async () => {
      const attachments = await fetchRequestAttachments(requestId);
      const imagePaths = attachments
        .filter((attachment) => isImageMimeType(attachment.mimeType))
        .map((attachment) => attachment.storagePath);
      const imageUrls = await createAttachmentUrls(imagePaths);
      if (!stale) setLoadState({ status: 'ready', attachments, imageUrls });
    })().catch((error: unknown) => {
      // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
      console.error('Talep ekleri okunamadı', error);
      if (!stale) setLoadState({ status: 'error' });
    });
    return () => {
      stale = true;
    };
  }, [requestId, attempt]);

  function retry() {
    setLoadState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }

  async function openFile(attachment: RequestAttachment) {
    setOpenError(null);
    try {
      // Adres her açışta yeniden alınır; kısa ömürlü olduğu için saklanmaz.
      const url = await createAttachmentUrl(attachment.storagePath);
      await Linking.openURL(url);
    } catch (error) {
      console.error('Ek açılamadı', error);
      setOpenError('Dosya açılamadı. Tekrar dene.');
    }
  }

  if (loadState.status === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={RENK.metin} accessibilityLabel="Ekler yükleniyor" />
      </View>
    );
  }

  if (loadState.status === 'error') {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="alert" style={styles.error}>
          Ekler yüklenemedi.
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
    );
  }

  const { attachments, imageUrls } = loadState;
  if (attachments.length === 0) return null;

  const images = attachments.filter((attachment) => isImageMimeType(attachment.mimeType));
  const files = attachments.filter((attachment) => !isImageMimeType(attachment.mimeType));

  return (
    <View style={styles.container}>
      <Text style={styles.heading} accessibilityRole="header">
        Ekler ({attachments.length})
      </Text>

      {images.length > 0 ? (
        <View style={styles.grid}>
          {images.map((attachment) => {
            const url = imageUrls.get(attachment.storagePath);
            return (
              <Pressable
                key={attachment.id}
                onPress={() => setOpenImage(attachment)}
                disabled={!url}
                accessibilityRole="imagebutton"
                accessibilityLabel={`${attachment.fileName} görselini tam ekran aç`}
                style={({ pressed }) => [styles.thumb, pressed && styles.pressed]}
              >
                {url ? (
                  <Image source={{ uri: url }} style={styles.thumbImage} resizeMode="cover" />
                ) : (
                  <Text style={styles.thumbMissing}>Görsel yüklenemedi</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {files.map((attachment) => (
        <Pressable
          key={attachment.id}
          onPress={() => openFile(attachment)}
          accessibilityRole="button"
          accessibilityLabel={`${attachment.fileName} dosyasını aç`}
          style={({ pressed }) => [styles.file, pressed && styles.pressed]}
        >
          <Text style={styles.fileName} numberOfLines={1}>
            {attachment.fileName}
          </Text>
          <Text style={styles.fileSize}>{formatFileSize(attachment.sizeBytes)}</Text>
        </Pressable>
      ))}

      {openError ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {openError}
        </Text>
      ) : null}

      <Modal
        visible={openImage !== null}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={() => setOpenImage(null)}
      >
        {/* Modal kendi ağacında güvenli alan bilgisini almak için sağlayıcı ister. */}
        <SafeAreaProvider>
          {openImage ? (
            <FullScreenImage
              attachment={openImage}
              url={imageUrls.get(openImage.storagePath) ?? null}
              onClose={() => setOpenImage(null)}
            />
          ) : null}
        </SafeAreaProvider>
      </Modal>
    </View>
  );
}

function FullScreenImage({
  attachment,
  url,
  onClose,
}: {
  attachment: RequestAttachment;
  url: string | null;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [loadFailed, setLoadFailed] = useState(false);

  return (
    <View style={styles.fullScreen}>
      {url && !loadFailed ? (
        <Image
          source={{ uri: url }}
          style={styles.fullImage}
          resizeMode="contain"
          accessibilityLabel={attachment.fileName}
          onError={(event) => {
            console.error('Ek görseli gösterilemedi', event.nativeEvent.error);
            setLoadFailed(true);
          }}
        />
      ) : (
        <Text style={styles.fullError}>Görsel gösterilemedi.</Text>
      )}
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Kapat"
        style={({ pressed }) => [
          styles.close,
          { top: insets.top + 12 },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.closeText}>Kapat</Text>
      </Pressable>
    </View>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik; giriş ekranında da aynı kural, #46).
const MIN_TOUCH_SIZE = 48;
const THUMB_SIZE = 96;

const styles = StyleSheet.create({
  container: { gap: 10, marginTop: 16 },
  heading: { fontSize: 16, fontWeight: '700', color: RENK.metin },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: RENK.kenar,
    backgroundColor: RENK.yumusak,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: { width: '100%', height: '100%' },
  thumbMissing: { fontSize: 12, color: RENK.ikincil, textAlign: 'center', padding: 6 },
  file: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    backgroundColor: RENK.yuzey,
  },
  fileName: { flex: 1, fontSize: 15, fontWeight: '600', color: RENK.metin },
  fileSize: { fontSize: 13, color: RENK.ikincil },
  error: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 14,
    color: RENK.hata,
    backgroundColor: RENK.hataZemin,
  },
  retry: {
    minHeight: MIN_TOUCH_SIZE,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: { fontSize: 15, fontWeight: '600', color: RENK.metin },
  fullScreen: { flex: 1, backgroundColor: '#000' },
  fullImage: { flex: 1 },
  fullError: { flex: 1, textAlign: 'center', textAlignVertical: 'center', color: '#fff' },
  close: {
    position: 'absolute',
    right: 16,
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: 16,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  closeText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  pressed: { opacity: 0.7 },
});
