import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import type { CapturedPhoto } from './CameraCapture';

type Props = {
  photo: CapturedPhoto;
  onUse: () => void;
  onRetake: () => void;
};

/** Çekilen fotoğrafı tam ekran gösterir. Kamera modalının üstüne opak katman olarak konur. */
export default function CaptureReview({ photo, onUse, onRetake }: Props) {
  const insets = useSafeAreaInsets();
  const [loadFailed, setLoadFailed] = useState(false);

  return (
    <View style={styles.screen}>
      <Image
        source={{ uri: photo.uri }}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel="Çekilen görsel"
        onError={(event) => {
          console.error('Çekilen görsel gösterilemedi', event.nativeEvent.error);
          setLoadFailed(true);
        }}
      />
      {loadFailed ? (
        <Text accessibilityRole="alert" style={styles.error}>
          Görsel gösterilemedi. Yeniden çekebilirsin.
        </Text>
      ) : null}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
        <Pressable
          onPress={onRetake}
          accessibilityRole="button"
          accessibilityLabel="Yeniden çek"
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>Yeniden çek</Text>
        </Pressable>
        <Pressable
          onPress={onUse}
          disabled={loadFailed}
          accessibilityRole="button"
          accessibilityLabel="Kullan"
          accessibilityState={{ disabled: loadFailed }}
          style={({ pressed }) => [
            styles.primary,
            loadFailed && styles.dim,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryText}>Kullan</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { ...StyleSheet.absoluteFill, backgroundColor: '#000000' },
  image: { flex: 1, width: '100%' },
  error: {
    position: 'absolute',
    top: '45%',
    alignSelf: 'center',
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
  bottom: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: '#000000',
  },
  secondary: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  primary: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: RENK.vurgu,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: RENK.metin, fontSize: 16, fontWeight: '700' },
  dim: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});
