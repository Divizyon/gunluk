// Giriş ekranlarında tekrar eden parçalar: ana buton, ikincil buton, uyarı kutusu, alan hatası.
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from './tema';

type ButonProps = {
  baslik: string;
  onPress: () => void;
  pasif?: boolean;
  /** İşlem sürerken: buton pasif olur, yanında dönen gösterge çıkar. */
  mesgul?: boolean;
};

export function AnaButon({ baslik, onPress, pasif = false, mesgul = false }: ButonProps) {
  const kapali = pasif || mesgul;
  return (
    <Pressable
      onPress={onPress}
      disabled={kapali}
      accessibilityRole="button"
      accessibilityState={{ disabled: kapali, busy: mesgul }}
      style={({ pressed }) => [
        styles.anaButon,
        pasif && !mesgul && styles.soluk,
        pressed && styles.basili,
      ]}
    >
      {mesgul ? <ActivityIndicator color={RENK.metin} /> : null}
      <Text style={styles.anaButonMetni}>{baslik}</Text>
    </Pressable>
  );
}

export function IkincilButon({
  baslik,
  onPress,
  tehlikeli = false,
}: {
  baslik: string;
  onPress: () => void;
  tehlikeli?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.ikincilButon, pressed && styles.basili]}
    >
      <Text style={[styles.ikincilMetin, tehlikeli && { color: RENK.hata }]}>{baslik}</Text>
    </Pressable>
  );
}

/** Ekranın üstündeki kırmızı uyarı kutusu (bağlantı yok, çok fazla deneme). */
export function UyariKutusu({ children }: { children: ReactNode }) {
  return (
    <View accessibilityRole="alert" style={styles.uyariKutusu}>
      <Text style={styles.uyariMetni}>{children}</Text>
    </View>
  );
}

/** Alanın altındaki kırmızı hata satırı (kayıtsız e-posta, geçersiz kod). */
export function AlanHatasi({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="alert" style={styles.alanHatasi}>
      {children}
    </Text>
  );
}

export const girisStilleri = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: RENK.zemin,
  },
  icerik: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
  },
  baslik: {
    marginTop: 28,
    marginBottom: 8,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    color: RENK.metin,
  },
  aciklama: {
    marginBottom: 32,
    fontSize: 15,
    lineHeight: 22,
    color: RENK.ikincil,
  },
  etiket: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
    color: RENK.metin,
  },
  girdi: {
    height: 52,
    borderWidth: 1,
    borderColor: RENK.kenar,
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: RENK.yuzey,
    fontSize: 16,
    color: RENK.metin,
  },
  girdiOdakli: {
    borderWidth: 2,
    borderColor: RENK.metin,
  },
  girdiHatali: {
    borderWidth: 2,
    borderColor: RENK.hata,
  },
  altNot: {
    marginTop: 'auto',
    paddingTop: 24,
    fontSize: 13,
    lineHeight: 19,
    color: RENK.ikincil,
    textAlign: 'center',
  },
  // Metin linkleri: 12 + 20 + 12 = 44 px dokunma alanı (task 40, en az 44 px).
  baglantiMetni: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: RENK.baglanti,
    paddingVertical: 12,
  },
});

const styles = StyleSheet.create({
  anaButon: {
    marginTop: 20,
    height: 52,
    borderRadius: 999,
    backgroundColor: RENK.vurgu,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anaButonMetni: {
    fontSize: 16,
    fontWeight: '700',
    color: RENK.metin,
  },
  ikincilButon: {
    height: 52,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: RENK.kenar,
    backgroundColor: RENK.yuzey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ikincilMetin: {
    fontSize: 16,
    fontWeight: '700',
    color: RENK.metin,
  },
  soluk: {
    opacity: 0.4,
  },
  basili: {
    opacity: 0.75,
  },
  uyariKutusu: {
    backgroundColor: RENK.hataZemin,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 20,
  },
  uyariMetni: {
    fontSize: 14,
    lineHeight: 20,
    color: RENK.hata,
  },
  alanHatasi: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: RENK.hata,
  },
});
