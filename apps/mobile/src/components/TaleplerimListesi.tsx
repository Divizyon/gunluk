import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TALEP_DURUMLARI, type TalepDurumu, type TalepOzeti } from '../constants/taleplerim';
import { tarihYaz } from '../utils/tarih';

type Props = {
  talepler: TalepOzeti[];
  // Durumlar dışarıdan verilebilir; tablo hazır olunca gerçek liste buradan geçecek.
  durumlar?: TalepDurumu[];
  // "Talep oluştur" düğmesi: formu açma işini ekranı kullanan yer yapar (gezinme henüz yok).
  onTalepOlustur: () => void;
  // Satıra dokununca: talep detayı (GNL-2.6-T3) bu fonksiyonla açılacak.
  onTalepSec?: (talep: TalepOzeti) => void;
};

export default function TaleplerimListesi({
  talepler,
  durumlar = TALEP_DURUMLARI,
  onTalepOlustur,
  onTalepSec,
}: Props) {
  // En yeniden en eskiye (AC2). Gelen diziyi bozmamak için kopyası sıralanır.
  const sirali = [...talepler].sort(
    (a, b) => Date.parse(b.sonGuncelleme) - Date.parse(a.sonGuncelleme),
  );

  if (sirali.length === 0) {
    return (
      <View style={styles.bos}>
        <Text style={styles.bosBaslik}>Henüz talebin yok</Text>
        <Text style={styles.bosAciklama}>
          Bir önerin ya da destek ihtiyacın olduğunda buradan talep oluşturabilirsin.
        </Text>
        <Pressable style={styles.olustur} onPress={onTalepOlustur} accessibilityRole="button">
          <Text style={styles.olusturYazi}>Talep oluştur</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={sirali}
      keyExtractor={(talep) => talep.id}
      contentContainerStyle={styles.liste}
      ListHeaderComponent={<Text style={styles.baslik}>Taleplerim</Text>}
      renderItem={({ item }) => (
        <TalepSatiri
          talep={item}
          durum={durumlar.find((d) => d.kod === item.durum)}
          onPress={onTalepSec ? () => onTalepSec(item) : undefined}
        />
      )}
    />
  );
}

function TalepSatiri({
  talep,
  durum,
  onPress,
}: {
  talep: TalepOzeti;
  durum: TalepDurumu | undefined;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={styles.satir}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <View style={styles.ustSatir}>
        <Text style={styles.takipNo}>{talep.takipNo}</Text>
        <Text style={styles.tarih}>{tarihYaz(talep.sonGuncelleme)}</Text>
      </View>
      <Text style={styles.satirBaslik} numberOfLines={2}>
        {talep.baslik}
      </Text>
      <Text style={styles.tur}>{talep.turAdi}</Text>
      <Text style={styles.durum}>
        <Text style={styles.durumAd}>{durum?.ad ?? talep.durum}</Text>
        {durum ? ` · ${durum.aciklama}` : ''}
      </Text>
    </Pressable>
  );
}

const MAVI = '#1565c0';

const styles = StyleSheet.create({
  liste: { padding: 16, gap: 10 },
  baslik: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  satir: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, gap: 4 },
  ustSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  takipNo: {
    fontSize: 12,
    color: '#555',
    backgroundColor: '#eee',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tarih: { fontSize: 12, color: '#666' },
  satirBaslik: { fontSize: 16, fontWeight: '600' },
  tur: { fontSize: 13, color: '#555' },
  durum: { fontSize: 13, color: '#333' },
  durumAd: { fontWeight: '700', color: MAVI },
  bos: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  bosBaslik: { fontSize: 18, fontWeight: '700' },
  bosAciklama: { fontSize: 14, color: '#555', textAlign: 'center' },
  olustur: {
    marginTop: 8,
    backgroundColor: MAVI,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  olusturYazi: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
