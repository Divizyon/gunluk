import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { selectionHaptic } from '../lib/haptics';
import { QUICK_REACTIONS } from '../reactions/reaction-state';
import Text from '../ui/AppText';

type QuickReactionPopupProps = {
  /** Açıkken parmağın ekrandaki dikey konumu (pageY); balon bunun üstünde açılır. Kapalıyken null. */
  anchorY: number | null;
  /** Kişinin bu kayıttaki tepkisi; balonda vurgulanır, aynısına dokunmak geri alır. */
  mine: string | null;
  onPick: (emoji: string) => void;
  onClose: () => void;
};

// Yatay ölçü: 6 emoji × 46 + 5 × 4 boşluk + 2 × 8 iç boşluk = 312 dp; 320 dp genişlikteki ekranlara da sığar.
const ITEM = 46;
const GAP = 4;
const PAD = 8;
const POPUP_HEIGHT = ITEM + PAD * 2;
/** Balon parmağın bu kadar üstünde durur; parmak emojileri kapatmasın. */
const ABOVE_FINGER = 84;
/** Seçilen emoji büyüyüp söndükten sonra balon kapanır (ms). */
const PICK_CLOSE_MS = 180;

/**
 * Akışta karta uzun basınca açılan hızlı ifade balonu: hızlı tepkiler yan yana, kişinin mevcut tepkisi vurgulu.
 * Emojiye dokununca tepki bırakılır (başkasıysa değişir, aynısıysa geri alınır) ve balon kapanır; boşluğa dokunmak
 * yalnız kapatır. Kayıt ve hata yönetimi karttaki useEntryReactions'tadır.
 */
export default function QuickReactionPopup({ anchorY, mine, onPick, onClose }: QuickReactionPopupProps) {
  const visible = anchorY !== null;
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const [appear] = useState(() => new Animated.Value(0));
  const [items] = useState(() => QUICK_REACTIONS.map(() => new Animated.Value(0)));
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    // Kart balonu her açılışta yeniden oluşturur; değerler sıfırdan başlar.
    if (!visible) return;
    Animated.parallel([
      Animated.spring(appear, { toValue: 1, useNativeDriver: true, speed: 22, bounciness: 8 }),
      Animated.stagger(
        28,
        items.map((value) => Animated.spring(value, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 12 })),
      ),
    ]).start();
  }, [visible, appear, items]);

  const pick = (emoji: string) => {
    if (picked) return;
    selectionHaptic();
    setPicked(emoji);
    onPick(emoji);
    Animated.timing(appear, {
      toValue: 0,
      duration: PICK_CLOSE_MS,
      delay: 60,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => onClose());
  };

  // Balon parmağın üstünde; üstte yer yoksa parmağın altına iner, ekrandan taşmaz.
  const top = (() => {
    if (anchorY === null) return 0;
    const minTop = insets.top + 8;
    const maxTop = screenHeight - insets.bottom - POPUP_HEIGHT - 8;
    const above = anchorY - ABOVE_FINGER;
    const placed = above >= minTop ? above : anchorY + 32;
    return Math.min(Math.max(placed, minTop), maxTop);
  })();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Kapat" />
      <Animated.View
        accessibilityViewIsModal
        accessibilityLabel="İfade seç"
        style={[
          styles.popup,
          {
            top,
            opacity: appear,
            transform: [
              { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
              { translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
            ],
          },
        ]}
      >
        {QUICK_REACTIONS.map((emoji, index) => {
          const selected = mine === emoji;
          const isPicked = picked === emoji;
          const value = items[index];
          return (
            <Animated.View
              key={emoji}
              style={{
                transform: [
                  { scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.3, isPicked ? 1.35 : 1] }) },
                  { translateY: value.interpolate({ inputRange: [0, 1], outputRange: [10, isPicked ? -6 : 0] }) },
                ],
                opacity: value,
              }}
            >
              <Pressable
                testID={`quick-reaction-${emoji}`}
                onPress={() => pick(emoji)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${emoji} tepkisi`}
                accessibilityHint={selected ? 'Tepkini geri alır' : 'Bu tepkiyi bırakır'}
                style={({ pressed }) => [styles.item, selected && styles.itemSelected, pressed && styles.itemPressed]}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  popup: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: GAP,
    padding: PAD,
    borderRadius: 999,
    backgroundColor: RENK.yuzey,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: RENK.kenar,
    shadowColor: '#1E2228',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  item: {
    width: ITEM,
    height: ITEM,
    borderRadius: ITEM / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemSelected: { backgroundColor: RENK.yumusak, borderWidth: 1, borderColor: RENK.vurgu },
  itemPressed: { backgroundColor: 'rgba(118,118,128,0.12)' },
  // Emoji sistem yazı tipinde; dar satır yüksekliğinde üstü kesilir.
  emoji: { fontSize: 28, lineHeight: 36, textAlignVertical: 'center', includeFontPadding: false },
});

