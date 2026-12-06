import { useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { getCameraAccess } from './camera-access';
import CameraCapture, { type CapturedPhoto } from './CameraCapture';
import CameraPermissionNotice from './CameraPermissionNotice';

type Props = {
  onImageCaptured: (photo: CapturedPhoto) => void;
  disabled?: boolean;
};

type ModalContent = 'none' | 'camera' | 'notice';

/** Kayıt formundaki "Görsel ekle" düğmesi: doğrudan kamerayı açar, galeri yoktur. */
export default function AddImageButton({ onImageCaptured, disabled = false }: Props) {
  const [, requestPermission, getPermission] = useCameraPermissions();
  const [view, setView] = useState<ModalContent>('none');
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
    setView('none');
  }

  function handleCapture(photo: CapturedPhoto) {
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
        onRequestClose={close}
      >
        {/* Modal kendi ağacında güvenli alan bilgisini almak için sağlayıcı ister. */}
        <SafeAreaProvider>
          {view === 'camera' ? (
            <CameraCapture onCapture={handleCapture} onClose={close} />
          ) : view === 'notice' ? (
            <CameraPermissionNotice onDismiss={close} />
          ) : null}
        </SafeAreaProvider>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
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
