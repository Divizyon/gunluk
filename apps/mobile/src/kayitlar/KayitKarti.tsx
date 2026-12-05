import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { metinOnizleme } from '@gunluk/shared';

import type { KayitOzeti } from './kayit-tipleri';
import {
  GORUNURLUK_ADLARI,
  TUR_ADLARI,
  kayitTarihiBicimle,
  programGunuBicimle,
} from './kayit-bicimleri';

type Props = {
  kayit: KayitOzeti;
  /** Karta dokununca detay açılır (21 · GNL-1.10-T3). */
  onPress?: (kayit: KayitOzeti) => void;
};

// GNL-1.10 AC3: tarih, program günü, tür, görünürlük ve metnin ilk 140 karakteri.
function KayitKarti({ kayit, onPress }: Props) {
  const programGunu = programGunuBicimle(kayit.programGunu);
  const turAdi = TUR_ADLARI[kayit.tur];
  const gorunurlukAdi = GORUNURLUK_ADLARI[kayit.gorunurluk];
  const tarih = kayitTarihiBicimle(kayit.kayitTarihi);

  return (
    <Pressable
      onPress={onPress ? () => onPress(kayit) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${tarih}, ${turAdi}, ${gorunurlukAdi} kaydı`}
      style={({ pressed }) => [styles.kart, pressed && styles.basili]}
    >
      <View style={styles.ustSatir}>
        <Text style={styles.tarih}>{tarih}</Text>
        {programGunu ? <Text style={styles.programGunu}>{programGunu}</Text> : null}
      </View>

      <View style={styles.etiketler}>
        <Text style={styles.etiket}>{turAdi}</Text>
        <Text style={[styles.etiket, styles.gorunurluk]}>{gorunurlukAdi}</Text>
      </View>

      <Text style={styles.metin}>{metinOnizleme(kayit.metin)}</Text>
    </Pressable>
  );
}

export default memo(KayitKarti);

const styles = StyleSheet.create({
  kart: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d9dce1',
    padding: 16,
    gap: 10,
  },
  basili: {
    opacity: 0.7,
  },
  ustSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tarih: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1c1f24',
  },
  programGunu: {
    fontSize: 13,
    color: '#5b6270',
  },
  etiketler: {
    flexDirection: 'row',
    gap: 6,
  },
  etiket: {
    fontSize: 12,
    color: '#1c1f24',
    backgroundColor: '#eef0f3',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: 'hidden',
  },
  gorunurluk: {
    backgroundColor: '#e7eefc',
  },
  metin: {
    fontSize: 15,
    lineHeight: 21,
    color: '#2b2f36',
  },
});
