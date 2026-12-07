import { useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getCameraAccess } from '../../camera/camera-access';
import CameraCapture, { type CapturedPhoto } from '../../camera/CameraCapture';
import CaptureReview from '../../camera/CaptureReview';
import { RENK } from '../../giris/tema';
import type { PickedAttachment } from './attachment-types';
import { attachmentFromCameraPhoto, pickFromFiles, pickFromGallery } from './pick-attachments';

type Props = {
  value: PickedAttachment[];
  onChange: (next: PickedAttachment[]) => void;
};

/**
 * Talep formundaki "Ek ekle" alanı (GNL-2.2-T2): Kamera, Galeri ve Dosyalar.
 * Kamera izni yoksa ayarlara yönlendiren mesaj çıkar; Galeri ve Dosyalar çalışmaya devam eder.
 * Seçilenlerin listesi, kaldırma ve sınır kontrolü GNL-2.2-T3'te gelir; burada yalnız adlar gösterilir.
 */
export default function AttachmentPicker({ value, onChange }: Props) {
  const [, requestPermission, getPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<CapturedPhoto | null>(null);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function add(items: PickedAttachment[]) {
    if (items.length > 0) onChange([...value, ...items]);
  }

  async function openCamera() {
    if (busy) return;
    setBusy(true);
    setError(null);
    setCameraBlocked(false);
    try {
      // Her basışta güncel izin okunur; ayarlardan dönen kullanıcı hemen devam edebilir.
      let access = getCameraAccess(await getPermission());
      if (access === 'requestable') {
        access = getCameraAccess(await requestPermission());
      }
      if (access === 'granted') {
        setCameraOpen(true);
      } else {
        setCameraBlocked(true);
      }
    } catch (e) {
      console.error('Kamera izni okunamadı', e);
      setError('Kamera açılamadı. Tekrar dene.');
    } finally {
      setBusy(false);
    }
  }

  async function pick(picker: () => Promise<PickedAttachment[]>, failure: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      add(await picker());
    } catch (e) {
      console.error('Ek seçilemedi', e);
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  function closeCamera() {
    setPendingPhoto(null);
    setCameraOpen(false);
  }

  function useCapturedPhoto() {
    if (!pendingPhoto) return;
    const photo = pendingPhoto;
    closeCamera();
    add([attachmentFromCameraPhoto(photo)]);
  }

  async function openSettings() {
    try {
      await Linking.openSettings();
    } catch (e) {
      console.error('Ayarlar açılamadı', e);
      setError('Ayarlar açılamadı. Telefonun ayarlarından Günlük için kamera iznini açabilirsin.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Ek ekle</Text>
      <View style={styles.row}>
        <SourceButton label="Kamera" onPress={openCamera} disabled={busy} />
        <SourceButton
          label="Galeri"
          onPress={() => pick(pickFromGallery, 'Galeri açılamadı. Tekrar dene.')}
          disabled={busy}
        />
        <SourceButton
          label="Dosyalar"
          onPress={() => pick(pickFromFiles, 'Dosyalar açılamadı. Tekrar dene.')}
          disabled={busy}
        />
      </View>

      {cameraBlocked ? (
        <View style={styles.notice} accessibilityRole="alert">
          <Text style={styles.noticeText}>
            Kamera izni verilmedi. Telefonun ayarlarından açabilirsin. Galeri ve Dosyalar ile ek
            eklemeye devam edebilirsin.
          </Text>
          <Pressable
            onPress={openSettings}
            accessibilityRole="button"
            accessibilityLabel="Ayarları aç"
            style={({ pressed }) => [styles.noticeButton, pressed && styles.pressed]}
          >
            <Text style={styles.noticeButtonText}>Ayarları aç</Text>
          </Pressable>
        </View>
      ) : null}

      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}

      {value.map((attachment) => (
        <Text key={attachment.id} style={styles.item} numberOfLines={1}>
          {attachment.name}
        </Text>
      ))}

      <Modal
        visible={cameraOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={pendingPhoto ? () => setPendingPhoto(null) : closeCamera}
      >
        {/* Modal kendi ağacında güvenli alan bilgisini almak için sağlayıcı ister. */}
        <SafeAreaProvider>
          <View style={styles.fill}>
            {/* Kamera önizlemenin altında bağlı kalır; "Yeniden çek" canlı kameraya anında döner. */}
            <CameraCapture
              onCapture={setPendingPhoto}
              onClose={closeCamera}
              paused={pendingPhoto !== null}
            />
            {pendingPhoto ? (
              <CaptureReview
                photo={pendingPhoto}
                onUse={useCapturedPhoto}
                onRetake={() => setPendingPhoto(null)}
              />
            ) : null}
          </View>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
}

function SourceButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.source, disabled && styles.dim, pressed && styles.pressed]}
    >
      <Text style={styles.sourceText}>{label}</Text>
    </Pressable>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik; giriş ekranında da aynı kural, #46).
const MIN_TOUCH_SIZE = 48;

const styles = StyleSheet.create({
  container: { gap: 8, marginTop: 12 },
  fill: { flex: 1 },
  label: { fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 8 },
  source: {
    flex: 1,
    minHeight: MIN_TOUCH_SIZE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    backgroundColor: RENK.yuzey,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  sourceText: { fontSize: 15, fontWeight: '600', color: RENK.metin },
  notice: {
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: RENK.yumusak,
  },
  noticeText: { fontSize: 14, lineHeight: 20, color: RENK.metin },
  noticeButton: {
    minHeight: MIN_TOUCH_SIZE,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.vurgu,
  },
  noticeButtonText: { fontSize: 15, fontWeight: '700', color: RENK.metin },
  error: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 14,
    color: RENK.hata,
    backgroundColor: RENK.hataZemin,
  },
  item: { fontSize: 14, color: RENK.ikincil },
  dim: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
