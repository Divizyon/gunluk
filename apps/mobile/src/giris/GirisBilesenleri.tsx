// Giriş ekranlarında tekrar eden parçalar: ana buton, ikincil buton, uyarı kutusu, alan hatası.
import { useRef, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, useWindowDimensions, View, type TextInputInstance } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Stop } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import GlassButton from '../ui/glass/GlassButton';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import { FONT } from '../theme/fonts';
import { RENK } from './tema';
import Text from '../ui/AppText';

type ButonProps = {
  baslik: string;
  onPress: () => void;
  pasif?: boolean;
  /** İşlem sürerken: buton pasif olur, yanında dönen gösterge çıkar. */
  mesgul?: boolean;
  /** Turuncu dışında bir vurgu rengi (kod adımında squad rengi). Verilmezse turuncu cam düğme. */
  renk?: string;
};

/** Ana eylem düğmesi: tam genişlik turuncu cam (docs/tasarim/design-rules.md §5, §7). */
export function AnaButon({ baslik, onPress, pasif = false, mesgul = false, renk }: ButonProps) {
  if (renk && renk !== RENK.turuncuKoyu) {
    // Squad renginde dolu düğme: cam düğmeyle aynı boy ve köşe.
    return (
      <Pressable
        onPress={onPress}
        disabled={pasif || mesgul}
        accessibilityRole="button"
        accessibilityLabel={baslik}
        accessibilityState={{ disabled: pasif || mesgul, busy: mesgul }}
        style={({ pressed }) => [
          styles.anaButon,
          styles.renkliButon,
          { backgroundColor: renk, shadowColor: renk },
          (pasif || mesgul) && styles.renkliButonPasif,
          pressed && styles.renkliButonBasili,
        ]}
      >
        {mesgul ? <ActivityIndicator color="#FFFFFF" /> : null}
        <Text style={styles.renkliButonYazi}>{baslik}</Text>
      </Pressable>
    );
  }
  return (
    <GlassButton
      label={baslik}
      onPress={onPress}
      disabled={pasif}
      busy={mesgul}
      height={52}
      style={styles.anaButon}
    />
  );
}

/** İkincil eylem: beyaz hap düğme (tehlikeli olursa yazı kırmızı). */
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

/** Ekranın üstündeki uyarı kutusu (bağlantı yok, çok fazla deneme): düz cam, tek cümle; bağlantı yoksa wifi-yok ikonu. */
export function UyariKutusu({ children, baglantiYok = false }: { children: ReactNode; baglantiYok?: boolean }) {
  return (
    <GlassView variant="flat" radius={18} style={styles.uyariKutusu}>
      <View accessibilityRole="alert" style={styles.uyariIc}>
        {baglantiYok ? <Icon name="wifi-off" color={RENK.hata} size={20} /> : null}
        <Text style={styles.uyariMetni}>{children}</Text>
      </View>
    </GlassView>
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

/** Giriş ekranlarının üstündeki marka satırı: turuncu altıgen + "Divizyon Günlüğü" (tasarım: Giris-Eposta). */
export function GirisLogo() {
  return (
    <View style={styles.logoSatir}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width={24} height={28} viewBox="0 0 24 28">
          <Polygon points="12,0 24,7 24,21 12,28 0,21 0,7" fill={RENK.vurgu} />
          <Polygon points="12,9 17,12 17,16 12,19 7,16 7,12" fill={RENK.zemin} />
        </Svg>
      </View>
      <Text style={styles.logoYazi}>Divizyon Günlüğü</Text>
    </View>
  );
}

/** Giriş ekranlarının vurgu rengi: varsayılan turuncu; kod adımında kişinin (bu telefonda hatırlanan) squad rengi. */
export type GirisRengi = { renk: string; yumusak: string; squadAdi?: string };

export const VARSAYILAN_GIRIS_RENGI: GirisRengi = { renk: RENK.turuncuKoyu, yumusak: RENK.yumusak };

/** "#RRGGBB" rengini koyulaştırır (oran 0–1). Başlık degradesinin alt ucu için. */
function koyulastir(hex: string, oran: number): string {
  const n = parseInt(hex.slice(1), 16);
  const kanal = (kayma: number) => Math.round(((n >> kayma) & 255) * (1 - oran));
  return `#${[16, 8, 0].map((k) => kanal(k).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Giriş ekranlarının başlığı (yerel tasarım, 4. deneme; referans: degrade başlık + dalgalı alt kenar): ekranın üstünü
 * durum çubuğunun arkasından kaplayan renkli degrade alan, alt kenarı dalgalı. Ortada beyaz cam altıgen içinde defter
 * işareti, beyaz başlık ve alt başlık. Kod adımında renk kişinin squad rengi; sol üstte geri düğmesi.
 */
export function GirisKahraman({
  baslik,
  altBaslik,
  renk = VARSAYILAN_GIRIS_RENGI,
  onGeri,
}: {
  baslik: string;
  altBaslik: ReactNode;
  renk?: GirisRengi;
  onGeri?: () => void;
}) {
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const yukseklik = top + 300;
  const dalga = 44;
  const govde = yukseklik - dalga;
  const sekil = `M0 0H${width}V${govde}C${width * 0.78} ${govde + dalga * 1.1} ${width * 0.55} ${govde - dalga * 0.5} ${width * 0.3} ${govde + dalga * 0.35}C${width * 0.17} ${govde + dalga * 0.8} ${width * 0.07} ${govde + dalga * 0.6} 0 ${govde + dalga * 0.4}Z`;
  const ikinciDalga = `M0 ${govde - 70}C${width * 0.25} ${govde - 30} ${width * 0.5} ${govde - 110} ${width} ${govde - 60}V${govde + 10}C${width * 0.6} ${govde - 40} ${width * 0.3} ${govde + 30} 0 ${govde - 10}Z`;
  return (
    <View style={[styles.baslikAlani, { height: yukseklik, marginTop: -top }]}>
      <StatusBar style="light" />
      <Svg width={width} height={yukseklik} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="giris-baslik" x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0" stopColor={renk.renk} stopOpacity={0.78} />
            <Stop offset="1" stopColor={koyulastir(renk.renk, 0.06)} />
          </LinearGradient>
        </Defs>
        <Path d={sekil} fill="url(#giris-baslik)" />
        <Path d={ikinciDalga} fill="#FFFFFF" fillOpacity={0.1} />
        <Circle cx={width * 0.88} cy={top + 40} r={70} fill="#FFFFFF" fillOpacity={0.07} />
        <Circle cx={width * 0.08} cy={top + 150} r={46} fill="#FFFFFF" fillOpacity={0.06} />
      </Svg>

      {onGeri ? (
        <Pressable onPress={onGeri} accessibilityRole="button" accessibilityLabel="E-postayı değiştir" hitSlop={8} style={[styles.geri, { top: top + 6 }]}>
          <Icon name="chevron-left" color="#FFFFFF" size={24} bold />
        </Pressable>
      ) : null}

      <View style={[styles.baslikIcerik, { paddingTop: top + 34 }]}>
        <View style={styles.logo} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={64} height={70} viewBox="0 0 100 110">
            <Polygon points="50,4 94,29 94,81 50,106 6,81 6,29" fill="#FFFFFF" fillOpacity={0.22} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} strokeLinejoin="round" />
          </Svg>
          <View style={styles.logoIkon}>
            <Icon name="journal" color="#FFFFFF" size={28} bold />
          </View>
        </View>
        <Text style={styles.baslikYazi} accessibilityRole="header">
          {baslik}
        </Text>
        <Text style={styles.altBaslikYazi}>{altBaslik}</Text>
        {renk.squadAdi ? (
          <View style={styles.squadHap}>
            <View style={styles.squadNokta} />
            <Text style={styles.squadYazi}>{renk.squadAdi}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** Başlığın altındaki form alanı: alanlar, düğme ve notlar. */
export function GirisKarti({ children }: { children: ReactNode }) {
  return <View style={styles.form}>{children}</View>;
}

/**
 * Kod kutuları: her hane ayrı kutuda; dokununca görünmez tek alan odaklanır (SMS/e-posta kodu otomatik doldurma ve
 * yapıştırma o alanda çalışır). Dolu kutu koyu, sıradaki kutu turuncu çerçeveli; hatada kutular kırmızı çerçeveli.
 */
export function KodKutulari({
  uzunluk,
  deger,
  onChange,
  onTamam,
  hatali = false,
  pasif = false,
  renk,
}: {
  renk?: string;
  uzunluk: number;
  deger: string;
  onChange: (deger: string) => void;
  onTamam?: () => void;
  hatali?: boolean;
  pasif?: boolean;
}) {
  const girdi = useRef<TextInputInstance>(null);
  return (
    <Pressable onPress={() => girdi.current?.focus()} accessibilityLabel={`${uzunluk} haneli kod, ${deger.length} hane girildi`}>
      <View style={styles.kodSatir}>
        {Array.from({ length: uzunluk }, (_, sira) => {
          const hane = deger[sira] ?? '';
          const sirada = sira === deger.length && !pasif;
          return (
            <View
              key={sira}
              style={[
                styles.kodKutu,
                hane !== '' && styles.kodKutuDolu,
                sirada && styles.kodKutuSirada,
                sirada && renk ? { borderColor: renk } : null,
                hatali && styles.kodKutuHatali,
              ]}
            >
              <Text style={styles.kodHane}>{hane}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={girdi}
        value={deger}
        onChangeText={(metin) => onChange(metin.replace(/\D/g, '').slice(0, uzunluk))}
        onSubmitEditing={onTamam}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={uzunluk}
        autoFocus
        editable={!pasif}
        caretHidden
        style={styles.gizliGirdi}
        accessibilityLabel={`${uzunluk} haneli kod`}
      />
    </Pressable>
  );
}

export const girisStilleri = StyleSheet.create({
  icerik: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  baslik: {
    marginTop: 32,
    marginBottom: 6,
    fontFamily: FONT.bold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.68,
    color: RENK.metin,
  },
  aciklama: {
    marginBottom: 28,
    fontFamily: FONT.regular,
    fontSize: 15,
    lineHeight: 22,
    color: RENK.ikincil,
  },
  altNot: {
    marginTop: 20,
    fontFamily: FONT.regular,
    fontSize: 13,
    lineHeight: 19,
    color: RENK.ikincil,
  },
  // Metin linkleri: 12 + 20 + 12 = 44 px dokunma alanı (en az 44 px).
  baglantiMetni: {
    fontFamily: FONT.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: RENK.baglanti,
    paddingVertical: 12,
  },
});

const styles = StyleSheet.create({
  baslikAlani: { marginHorizontal: -16 },
  geri: { position: 'absolute', left: 12, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  baslikIcerik: { alignItems: 'center', paddingHorizontal: 24 },
  logo: { width: 64, height: 70, alignItems: 'center', justifyContent: 'center' },
  logoIkon: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  baslikYazi: { marginTop: 16, fontFamily: FONT.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, color: '#FFFFFF', textAlign: 'center' },
  altBaslikYazi: { marginTop: 6, fontFamily: FONT.regular, fontSize: 15, lineHeight: 21, color: 'rgba(255,255,255,0.88)', textAlign: 'center', maxWidth: 320 },
  squadHap: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)' },
  squadNokta: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#FFFFFF' },
  squadYazi: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 17, color: '#FFFFFF' },
  form: { paddingHorizontal: 8, paddingTop: 20, gap: 6 },
  renkliButon: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  renkliButonPasif: { opacity: 0.45, shadowOpacity: 0 },
  renkliButonBasili: { opacity: 0.85 },
  renkliButonYazi: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: '#FFFFFF' },
  kodSatir: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  kodKutu: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(33,33,33,0.1)',
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  kodKutuDolu: { borderColor: 'rgba(33,33,33,0.22)', backgroundColor: '#FFFFFF' },
  kodKutuSirada: { borderColor: RENK.turuncuKoyu, borderWidth: 2 },
  kodKutuHatali: { borderColor: RENK.hata },
  kodHane: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, color: RENK.metin },
  gizliGirdi: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  logoSatir: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logoYazi: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24, color: RENK.metin },
  anaButon: {
    marginTop: 20,
  },
  ikincilButon: {
    height: 52,
    borderRadius: 26,
    backgroundColor: RENK.yuzey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ikincilMetin: {
    fontFamily: FONT.bold,
    fontSize: 16,
    color: RENK.metin,
  },
  basili: {
    opacity: 0.75,
  },
  uyariKutusu: {
    marginBottom: 20,
  },
  uyariIc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  uyariMetni: {
    flex: 1,
    fontFamily: FONT.semibold,
    fontSize: 14,
    lineHeight: 20,
    color: RENK.hata,
  },
  alanHatasi: {
    marginTop: 8,
    fontFamily: FONT.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: RENK.hata,
  },
});
