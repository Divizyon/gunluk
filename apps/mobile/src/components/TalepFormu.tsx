import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  KIM_GOREBILIR_SECENEKLERI,
  VARSAYILAN_KIM_GOREBILIR,
  type KimGorebilir,
} from '../constants/kim-gorebilir';
import {
  ACIKLAMA_EN_FAZLA,
  BASLIK_EN_FAZLA,
  TALEP_TURLERI,
  type TalepTuru,
} from '../constants/talep';

export type YeniTalep = {
  turId: string;
  altTurId: string | null;
  baslik: string;
  aciklama: string;
  kimGorebilir: KimGorebilir;
};

type Props = {
  // Tür listesi dışarıdan verilebilir; tablo hazır olunca gerçek liste buradan geçecek.
  turler?: TalepTuru[];
  // Kaydetme işlemi (GNL-2.1-T2) henüz yok; formu kullanan yer bu fonksiyonu verir.
  onGonder: (talep: YeniTalep) => void;
};

export default function TalepFormu({ turler = TALEP_TURLERI, onGonder }: Props) {
  const [turId, setTurId] = useState<string | null>(null);
  const [altTurId, setAltTurId] = useState<string | null>(null);
  const [baslik, setBaslik] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kimGorebilir, setKimGorebilir] = useState<KimGorebilir>(VARSAYILAN_KIM_GOREBILIR);

  const seciliTur = turler.find((tur) => tur.id === turId);
  const altTurler = seciliTur?.altTurler ?? [];

  const turEksik = turId === null;
  const baslikEksik = baslik.trim().length === 0;
  const aciklamaEksik = aciklama.trim().length === 0;
  const gonderilebilir = !turEksik && !baslikEksik && !aciklamaEksik;

  function turSec(yeniTurId: string) {
    setTurId(yeniTurId);
    // Tür değişince eski türün alt türü geçersiz olur.
    setAltTurId(null);
  }

  function gonder() {
    if (!gonderilebilir || turId === null) return;
    onGonder({
      turId,
      altTurId,
      baslik: baslik.trim(),
      aciklama: aciklama.trim(),
      kimGorebilir,
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.kapsayici} keyboardShouldPersistTaps="handled">
      <Text style={styles.baslik}>Yeni talep</Text>

      <AlanBasligi etiket="Tür" eksik={turEksik} />
      <View style={styles.secenekler}>
        {turler.map((tur) => (
          <Secenek
            key={tur.id}
            ad={tur.ad}
            secili={tur.id === turId}
            onPress={() => turSec(tur.id)}
          />
        ))}
      </View>

      {altTurler.length > 0 && (
        <>
          <AlanBasligi etiket="Alt tür (isteğe bağlı)" eksik={false} />
          <View style={styles.secenekler}>
            {altTurler.map((altTur) => (
              <Secenek
                key={altTur.id}
                ad={altTur.ad}
                secili={altTur.id === altTurId}
                // Seçili alt türe tekrar basınca seçim kalkar; alt tür zorunlu değil.
                onPress={() => setAltTurId(altTur.id === altTurId ? null : altTur.id)}
              />
            ))}
          </View>
        </>
      )}

      <AlanBasligi etiket="Başlık" eksik={baslikEksik} />
      <TextInput
        style={[styles.girdi, baslikEksik && styles.girdiEksik]}
        value={baslik}
        onChangeText={setBaslik}
        maxLength={BASLIK_EN_FAZLA}
        placeholder="Kısaca ne istiyorsun?"
        accessibilityLabel="Başlık"
      />
      <Text style={styles.sayac}>
        {baslik.length}/{BASLIK_EN_FAZLA}
      </Text>

      <AlanBasligi etiket="Açıklama" eksik={aciklamaEksik} />
      <TextInput
        style={[styles.girdi, styles.cokSatir, aciklamaEksik && styles.girdiEksik]}
        value={aciklama}
        onChangeText={setAciklama}
        maxLength={ACIKLAMA_EN_FAZLA}
        placeholder="Ayrıntıları yaz"
        multiline
        textAlignVertical="top"
        accessibilityLabel="Açıklama"
      />
      <Text style={styles.sayac}>
        {aciklama.length}/{ACIKLAMA_EN_FAZLA}
      </Text>

      <AlanBasligi etiket="Kim görebilir?" eksik={false} />
      {KIM_GOREBILIR_SECENEKLERI.map((secenek) => (
        <Pressable
          key={secenek.deger}
          style={[styles.gorunurluk, secenek.deger === kimGorebilir && styles.secenekSecili]}
          onPress={() => setKimGorebilir(secenek.deger)}
          accessibilityRole="radio"
          accessibilityState={{ selected: secenek.deger === kimGorebilir }}
        >
          <Text style={styles.gorunurlukAd}>{secenek.ad}</Text>
          <Text style={styles.gorunurlukAciklama}>{secenek.aciklama}</Text>
        </Pressable>
      ))}

      <Pressable
        style={[styles.gonder, !gonderilebilir && styles.gonderPasif]}
        onPress={gonder}
        disabled={!gonderilebilir}
        accessibilityRole="button"
        accessibilityState={{ disabled: !gonderilebilir }}
      >
        <Text style={styles.gonderYazi}>Gönder</Text>
      </Pressable>
    </ScrollView>
  );
}

function AlanBasligi({ etiket, eksik }: { etiket: string; eksik: boolean }) {
  return (
    <View style={styles.alanBasligi}>
      <Text style={styles.etiket}>{etiket}</Text>
      {eksik && <Text style={styles.eksikYazi}>Zorunlu alan</Text>}
    </View>
  );
}

function Secenek({ ad, secili, onPress }: { ad: string; secili: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={[styles.secenek, secili && styles.secenekSecili]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: secili }}
    >
      <Text>{ad}</Text>
    </Pressable>
  );
}

const KIRMIZI = '#c62828';
const MAVI = '#1565c0';

const styles = StyleSheet.create({
  kapsayici: { padding: 16, gap: 6 },
  baslik: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  alanBasligi: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  etiket: { fontSize: 15, fontWeight: '600' },
  eksikYazi: { fontSize: 13, color: KIRMIZI },
  secenekler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  secenek: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  secenekSecili: { borderColor: MAVI, backgroundColor: '#e3f2fd' },
  girdi: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 10, fontSize: 15 },
  girdiEksik: { borderColor: KIRMIZI },
  cokSatir: { minHeight: 120 },
  sayac: { alignSelf: 'flex-end', fontSize: 12, color: '#666' },
  gorunurluk: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 10, gap: 2 },
  gorunurlukAd: { fontSize: 15, fontWeight: '600' },
  gorunurlukAciklama: { fontSize: 13, color: '#555' },
  gonder: {
    marginTop: 20,
    backgroundColor: MAVI,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  gonderPasif: { backgroundColor: '#9e9e9e' },
  gonderYazi: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
