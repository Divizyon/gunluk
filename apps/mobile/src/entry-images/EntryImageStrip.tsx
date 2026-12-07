import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import { formatProgress, type EntryImage } from './entry-image-state';

type Props = {
  images: readonly EntryImage[];
  onRetry: (key: number) => void;
};

// "Tekrar dene" tek satıra sığacak genişlik.
const TILE = 96;

/**
 * Formdaki görsellerin yatay şeridi (GNL-1.5-T4): her görselde kendi yükleme durumu.
 * Hazırlanıyor: dönen gösterge · Yükleniyor: çubuk ve yüzde · Yüklenemedi: "Tekrar dene".
 * "Kaldır" 15'te (GNL-1.6-T1) bu şeride eklenecek.
 */
export default function EntryImageStrip({ images, onRetry }: Props) {
  if (images.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      testID="entry-image-strip"
    >
      {images.map((image, index) => (
        <ImageTile key={image.key} image={image} position={index + 1} onRetry={onRetry} />
      ))}
    </ScrollView>
  );
}

function ImageTile({
  image,
  position,
  onRetry,
}: {
  image: EntryImage;
  position: number;
  onRetry: (key: number) => void;
}) {
  const label = `Görsel ${position}: ${statusLabel(image)}`;

  return (
    <View style={styles.tile} accessible={image.status !== 'failed'} accessibilityLabel={label}>
      <Image
        source={{ uri: image.preparedUri ?? image.sourceUri }}
        style={styles.thumb}
        resizeMode="cover"
        onError={(event) => console.error('Görsel önizlemesi gösterilemedi', event.nativeEvent.error)}
      />

      {image.status === 'preparing' ? (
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

      {image.status === 'failed' ? (
        <View style={[styles.overlay, styles.failed]}>
          <Text style={styles.failedText}>Yüklenemedi</Text>
          <Pressable
            onPress={() => onRetry(image.key)}
            accessibilityRole="button"
            accessibilityLabel={`Görsel ${position} yüklenemedi. Tekrar dene`}
            hitSlop={8}
            style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Tekrar dene</Text>
          </Pressable>
        </View>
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
  failed: { backgroundColor: 'rgba(163, 50, 59, 0.85)' },
  failedText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: RENK.yuzey },
  retry: {
    minHeight: 32,
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: RENK.yuzey,
    justifyContent: 'center',
  },
  retryText: { fontSize: 12, fontWeight: '700', color: RENK.hata },
  pressed: { opacity: 0.7 },
});
