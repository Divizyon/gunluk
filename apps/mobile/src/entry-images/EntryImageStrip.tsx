import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import { formatProgress, type EntryImage } from './entry-image-state';

type Props = {
  images: readonly EntryImage[];
  onRetry: (key: number) => void;
  onRemove: (key: number) => void;
};

// "Tekrar dene" tek satıra sığacak genişlik.
const TILE = 96;

/**
 * Formdaki görsellerin yatay şeridi. Her görselde kendi durumu (GNL-1.5-T4) ve "Kaldır" (GNL-1.6-T1).
 * Hazırlanıyor: dönen gösterge · Yükleniyor: çubuk ve yüzde · Yüklenemedi: "Tekrar dene"
 * Kaldırılıyor: dönen gösterge · Kaldırılamadı: "Tekrar dene" (dosya silinmeden görsel listeden çıkmaz).
 */
export default function EntryImageStrip({ images, onRetry, onRemove }: Props) {
  if (images.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      testID="entry-image-strip"
    >
      {images.map((image, index) => (
        <ImageTile
          key={image.key}
          image={image}
          position={index + 1}
          onRetry={onRetry}
          onRemove={onRemove}
        />
      ))}
    </ScrollView>
  );
}

function ImageTile({
  image,
  position,
  onRetry,
  onRemove,
}: {
  image: EntryImage;
  position: number;
  onRetry: (key: number) => void;
  onRemove: (key: number) => void;
}) {
  const failedText =
    image.status === 'failed' ? 'Yüklenemedi' : image.status === 'removeFailed' ? 'Kaldırılamadı' : null;

  return (
    <View style={styles.tile}>
      <Image
        source={{ uri: image.preparedUri ?? image.sourceUri }}
        style={styles.thumb}
        resizeMode="cover"
        accessible
        accessibilityLabel={`Görsel ${position}: ${statusLabel(image)}`}
        onError={(event) => console.error('Görsel önizlemesi gösterilemedi', event.nativeEvent.error)}
      />

      {image.status === 'preparing' || image.status === 'removing' ? (
        <View style={styles.overlay}>
          <ActivityIndicator color={RENK.yuzey} />
        </View>
      ) : null}

      {image.status === 'uploading' ? (
        <View style={styles.overlay}>
          <Text style={styles.percent}>{formatProgress(image.progress)}</Text>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.floor(image.progress * 100) }}
          >
            <View style={[styles.fill, { width: `${Math.floor(image.progress * 100)}%` }]} />
          </View>
        </View>
      ) : null}

      {failedText ? (
        <View style={[styles.overlay, styles.failed]}>
          <Text style={styles.failedText}>{failedText}</Text>
          <Pressable
            onPress={() => onRetry(image.key)}
            accessibilityRole="button"
            accessibilityLabel={`Görsel ${position} ${failedText.toLocaleLowerCase('tr')}. Tekrar dene`}
            hitSlop={8}
            style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
      ) : null}

      {image.status !== 'removing' ? (
        <Pressable
          onPress={() => onRemove(image.key)}
          accessibilityRole="button"
          accessibilityLabel={`Görsel ${position}: Kaldır`}
          // Görünür düğme 28 px; dokunma alanı 44 px.
          hitSlop={8}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
        >
          <Text style={styles.removeText}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function statusLabel(image: EntryImage): string {
  switch (image.status) {
    case 'preparing':
      return 'hazırlanıyor';
    case 'uploading':
      return `yükleniyor, ${formatProgress(image.progress)}`;
    case 'uploaded':
      return 'yüklendi';
    case 'failed':
      return 'yüklenemedi';
    case 'removing':
      return 'kaldırılıyor';
    case 'removeFailed':
      return 'kaldırılamadı';
  }
}

const styles = StyleSheet.create({
  row: { gap: 8 },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: RENK.kenar,
  },
  thumb: { width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(33, 33, 33, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 6,
  },
  percent: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: RENK.yuzey,
    fontVariant: ['tabular-nums'],
  },
  track: {
    alignSelf: 'stretch',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: RENK.vurgu },
  // Metin sağ üstteki Kaldır düğmesinin (4 + 28 dp) altında kalsın.
  failed: { backgroundColor: 'rgba(163, 50, 59, 0.85)', paddingTop: 32 },
  failedText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: RENK.yuzey },
  retry: {
    minHeight: 32,
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: RENK.yuzey,
    justifyContent: 'center',
  },
  retryText: { fontSize: 12, fontWeight: '700', color: RENK.hata },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(33, 33, 33, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { fontSize: 14, lineHeight: 16, fontWeight: '700', color: RENK.yuzey },
  pressed: { opacity: 0.7 },
});
