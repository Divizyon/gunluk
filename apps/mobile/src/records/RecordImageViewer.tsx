import { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import type { RecordImage } from './record-types';

type Props = {
  images: RecordImage[];
  /** Açık görselin sırası; null iken görüntüleyici kapalıdır. */
  openIndex: number | null;
  onClose: () => void;
};

/**
 * 26 · GNL-1.7-T3 (AC2): kayıt detayında dokunulan görsel tam ekran açılır; yana kaydırarak diğer görsellere
 * geçilir. Görseller detaydaki sırayla (eklenme sırası) gelir.
 */
export default function RecordImageViewer({ images, openIndex, onClose }: Props) {
  return (
    <Modal
      visible={openIndex !== null}
      animationType="fade"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      {/* Modal kendi ağacında güvenli alan bilgisini almak için sağlayıcı ister. */}
      <SafeAreaProvider>
        {openIndex !== null ? <Gallery images={images} initialIndex={openIndex} onClose={onClose} /> : null}
      </SafeAreaProvider>
    </Modal>
  );
}

type Size = { width: number; height: number };

function Gallery({
  images,
  initialIndex,
  onClose,
}: {
  images: RecordImage[];
  initialIndex: number;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const start = Math.min(Math.max(initialIndex, 0), images.length - 1);
  const [index, setIndex] = useState(start);
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  // Sayfa boyutu görsel alanının gerçekte kapladığı yerden ölçülür; pencere boyutu bu alanla aynı değildir
  // (sistem çubukları, üst şerit). Ölçü gelmeden liste çizilmez, ilk görsel doğru sayfada açılır.
  const [size, setSize] = useState<Size | null>(null);

  function onLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    setSize((previous) =>
      previous && previous.width === width && previous.height === height ? previous : { width, height },
    );
  }

  // Sayfa kaydırma bitince görünen görselin sırası sayaca yazılır.
  function onScrollEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!size) return;
    const next = Math.round(event.nativeEvent.contentOffset.x / size.width);
    setIndex(Math.min(Math.max(next, 0), images.length - 1));
  }

  return (
    // Arka plan tam ekran siyahtır; görsel güvenli alanın içine sığdırılır. Böylece Dynamic Island, çentik ve
    // ana ekran çubuğu görselin hiçbir kısmını örtmez.
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.area} onLayout={onLayout}>
        {size ? (
          <FlatList
            data={images}
            keyExtractor={(image) => image.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={start}
            getItemLayout={(_, i) => ({ length: size.width, offset: size.width * i, index: i })}
            onMomentumScrollEnd={onScrollEnd}
            renderItem={({ item, index: i }) => (
              // Genişlik ve yükseklik sabit verilir; flex kullanılmaz, yoksa yatay listede sayfa ekran genişliğinden
              // sapar ve kaydırma sayfaya oturmaz.
              <View style={[styles.page, size]}>
                {failed.has(item.id) ? (
                  <Text style={styles.error}>Görsel gösterilemedi.</Text>
                ) : (
                  <Image
                    source={item.source}
                    style={size}
                    resizeMode="contain"
                    accessibilityLabel={`Görsel ${i + 1} / ${images.length}`}
                    onError={(event) => {
                      console.error('Kayıt görseli gösterilemedi', event.nativeEvent.error);
                      setFailed((previous) => new Set(previous).add(item.id));
                    }}
                  />
                )}
              </View>
            )}
          />
        ) : null}
      </View>
      {/* Kapat ve sayaç görselin üstünde yüzer; güvenli alanın tepesine (Island'ın hemen altına) hizalanır. */}
      <View style={[styles.top, { top: insets.top }]} pointerEvents="box-none">
        {images.length > 1 ? (
          <Text style={styles.counter} accessibilityLiveRegion="polite">
            {index + 1} / {images.length}
          </Text>
        ) : (
          <View />
        )}
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Kapat"
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <Text style={styles.closeText}>Kapat</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Dokunma alanı en az 44 px (erişilebilirlik; giriş ekranında da aynı kural, #46).
const MIN_TOUCH_SIZE = 48;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  page: { justifyContent: 'center', alignItems: 'center' },
  error: { color: '#fff', fontSize: 15 },
  area: { flex: 1 },
  top: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  counter: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  close: {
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
