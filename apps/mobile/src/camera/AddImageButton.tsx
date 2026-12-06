import { useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { getCameraAccess } from './camera-access';
import CameraCapture, { type CapturedPhoto } from './CameraCapture';
import CameraPermissionNotice from './CameraPermissionNotice';
import CaptureReview from './CaptureReview';

type Props = {
  onImageCaptured: (photo: CapturedPhoto) => void;
  disabled?: boolean;
};

type ModalContent = 'none' | 'camera' | 'notice';

/** Kayıt formundaki "Görsel ekle" düğmesi: doğrudan kamerayı açar, galeri yoktur. */
export default function AddImageButton({ onImageCaptured, disabled = false }: Props) {
  const [, requestPermission, getPermission] = useCameraPermissions();
  const [view, setView] = useState<ModalContent>('none');
  const [pendingPhoto, setPendingPhoto] = useState<CapturedPhoto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPress() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      // Her basışta güncel izin okunur; ayarlardan dönen kullanıcı hemen devam edebilir.
      let access = getCameraAccess(await getPermission());
      if (access === 'requestable') {
        access = getCameraAccess(await requestPermission());
      }
      setView(access === 'granted' ? 'camera' : 'notice');
    } catch (e) {
      console.error('Kamera izni okunamadı', e);
      setError('Kamera açılamadı. Tekrar dene.');
    } finally {
      setBusy(false);
    }
  }

  function close() {
    setPendingPhoto(null);
    setView('none');
  }

  // Çekilen fotoğraf forma gitmez; önce önizlemede onaylanır.
  function handleCapture(photo: CapturedPhoto) {
    setPendingPhoto(photo);
  }

  function retake() {
    setPendingPhoto(null);
  }

  function acceptPhoto() {
    if (!pendingPhoto) return;
    const photo = pendingPhoto;
    setPendingPhoto(null);
    setView('none');
    onImageCaptured(photo);
  }

  const off = disabled || busy;

  return (
    <>
      <Pressable
        onPress={onPress}
        disabled={off}
        accessibilityRole="button"
        accessibilityLabel="Görsel ekle"
        accessibilityState={{ disabled: off, busy }}
        style={({ pressed }) => [styles.button, off && styles.dim, pressed && styles.pressed]}
      >
        <Text style={styles.text}>Görsel ekle</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      <Modal
        visible={view !== 'none'}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={pendingPhoto ? retake : close}
      >
        {/* Modal kendi ağacında güvenli alan bilgisini almak için sağlayıcı ister. */}
        <SafeAreaProvider>
          {view === 'camera' ? (
            // Kamera önizlemenin altında bağlı kalır; "Yeniden çek" canlı kameraya anında döner.
            <View style={styles.fill}>
              <CameraCapture
                onCapture={handleCapture}
                onClose={close}
                paused={pendingPhoto !== null}
              />
              {pendingPhoto ? (
                <CaptureReview photo={pendingPhoto} onUse={acceptPhoto} onRetake={retake} />
              ) : null}
            </View>
          ) : view === 'notice' ? (
            <CameraPermissionNotice onDismiss={close} />
          ) : null}
        </SafeAreaProvider>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  button: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENK.kenar,
    backgroundColor: RENK.yuzey,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  text: { fontSize: 16, fontWeight: '600', color: RENK.metin },
  error: { marginTop: 8, fontSize: 14, color: RENK.hata },
  dim: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
