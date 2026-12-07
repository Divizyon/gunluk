import { CameraView } from 'expo-camera';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';

export type CapturedPhoto = {
  uri: string;
  width: number;
  height: number;
  /** Kameranın bildirdiği biçim (ör. 'jpg'); biçim kontrolünde kullanılır. */
  format?: string;
};

type Props = {
  onCapture: (photo: CapturedPhoto) => void;
  onClose: () => void;
  /** Önizleme açıkken true: deklanşör kapanır. */
  paused?: boolean;
};

/** Tam ekran fotoğraf çekme. Galeri yok; yalnızca arka kamera. Bir `Modal` içinde kullanılır. */
export default function CameraCapture({ onCapture, onClose, paused = false }: Props) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shutterDisabled = !ready || capturing || paused;

  async function takePhoto() {
    if (shutterDisabled || !cameraRef.current) return;
    setCapturing(true);
    setError(null);
    try {
      const photo = await cameraRef.current.takePictureAsync();
      onCapture({ uri: photo.uri, width: photo.width, height: photo.height, format: photo.format });
    } catch (e) {
      console.error('Fotoğraf çekilemedi', e);
      setError('Fotoğraf çekilemedi. Tekrar dene.');
    } finally {
      setCapturing(false);
    }
  }

  return (
    <View style={styles.screen}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        // Uygulama dikeye kilitli; iOS'ta telefon yan tutulunca yatay fotoğraf çekilsin (Android kendisi algılar).
        responsiveOrientationWhenOrientationLocked
        onCameraReady={() => setReady(true)}
        onMountError={(event) => {
          console.error('Kamera açılamadı', event.message);
          setError('Kamera açılamadı. Kapatıp tekrar dene.');
        }}
      />
      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Kamerayı kapat"
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
        >
          <Text style={styles.closeText}>Kapat</Text>
        </Pressable>
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Pressable
          onPress={takePhoto}
          disabled={shutterDisabled}
          accessibilityRole="button"
          accessibilityLabel="Fotoğraf çek"
          accessibilityState={{ disabled: shutterDisabled, busy: capturing }}
          style={({ pressed }) => [
            styles.shutterOuter,
            shutterDisabled && styles.dim,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000000' },
  top: { paddingHorizontal: 20, alignItems: 'flex-start' },
  closeButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  closeText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', gap: 16 },
  error: {
    marginHorizontal: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    overflow: 'hidden',
    textAlign: 'center',
    fontSize: 14,
    color: RENK.hata,
    backgroundColor: RENK.hataZemin,
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFFFFF' },
  dim: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});
