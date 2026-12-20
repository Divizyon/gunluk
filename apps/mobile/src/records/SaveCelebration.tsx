import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import Icon from '../ui/Icon';

/** Kutlama ekranda bu kadar kalır, sonra editör kapanır (task: yaklaşık 1 sn). */
export const CELEBRATION_MS = 1000;

export const CELEBRATION_TEXT = 'Bir adım daha attın.';

/**
 * 12 · GNL-1.1-T2 (revize, 20 Aralık): yeni kayıt kaydedilince amber ✓, "Bir adım daha attın." ve hafif titreşim.
 * "Hareketi azalt" açıksa ✓ animasyonsuz görünür (tasarım kuralları §6); metin ve titreşim aynı kalır.
 * Süre dolunca `onDone` çağrılır (editörü kapatmak çağıranın işidir). Ekrandan çıkılırsa zamanlayıcı temizlenir.
 */
export default function SaveCelebration({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(0.6));

  useEffect(() => {
    // Titreşim desteklenmeyen cihazda ya da simülatörde başarısız olabilir; kayıt etkilenmez.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch((error: unknown) => {
      console.error('Titreşim verilemedi', error);
    });
    const timer = setTimeout(onDone, CELEBRATION_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  useEffect(() => {
    if (reduced) {
      scale.setValue(1);
      return;
    }
    Animated.spring(scale, { toValue: 1, speed: 12, bounciness: 12, useNativeDriver: true }).start();
  }, [reduced, scale]);

  return (
    <View testID="save-celebration" accessible accessibilityLiveRegion="polite" accessibilityLabel={CELEBRATION_TEXT} style={styles.screen}>
      <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
        <Icon name="check" color={RENK.turuncuUstu} size={44} bold />
      </Animated.View>
      <Text style={styles.text}>{CELEBRATION_TEXT}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    backgroundColor: RENK.zemin,
  },
  circle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.vurgu,
  },
  text: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.2, color: RENK.metin },
});
