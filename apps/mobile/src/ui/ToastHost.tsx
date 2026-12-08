import { useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import Icon from './Icon';
import { getToast, subscribeToast } from './toast';

/**
 * Bilgi mesajını ekranın üstünde, durum çubuğunun altında gösterir (z-toast: her şeyin üstünde).
 * Ekran okuyucuya da okunur; dokunuşları engellemez.
 */
export default function ToastHost() {
  const toast = useSyncExternalStore(subscribeToast, getToast, getToast);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (toast) AccessibilityInfo.announceForAccessibility(toast.message);
  }, [toast]);

  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[styles.wrapper, { top: insets.top + 8 }]}>
      <View testID="toast" accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.toast}>
        <Icon name="check" color={RENK.zemin} size={16} bold />
        <Text style={styles.text}>{toast.message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 40, elevation: 40 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: RENK.metin,
  },
  text: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: RENK.zemin },
});
