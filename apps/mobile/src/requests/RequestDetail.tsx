import type { ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { KIM_GOREBILIR_SECENEKLERI } from './audience';
import {
  TALEP_DURUMLARI,
  type TalepDetayi as TalepDetayiVerisi,
  type TalepDurumu,
} from './my-requests';
import { tarihYaz } from '../utils/format-date';

type Props = {
  // null: talep yok ya da görme yetkisi yok. Asıl korumayı veritabanı (RLS, can_see_request) yapar;
  // yetkisi olmayana talep hiç gelmez, ekran yalnızca bunu kullanıcıya söyler.
  talep: TalepDetayiVerisi | null;
  // Durumlar dışarıdan verilebilir; tablo hazır olunca gerçek liste buradan geçecek.
  durumlar?: TalepDurumu[];
  onGeri: () => void;
  // Verilmezse "İptal et" düğmesi görünmez. Kimin görebileceğine çağıran karar verir (iptalEdilebilir).
  onIptal?: () => void;
};

export default function RequestDetail({
  talep,
  durumlar = TALEP_DURUMLARI,
  onGeri,
  onIptal,
}: Props) {
  if (talep === null) {
    return (
      <View style={styles.kapsayici}>
        <GeriDugmesi onPress={onGeri} />
        <View style={styles.yok}>
          {/* Yetkisiz ve olmayan talep için aynı mesaj: talebin var olup olmadığı belli edilmez. */}
          <Text style={styles.yokBaslik}>Talep açılamadı</Text>
          <Text style={styles.yokAciklama}>Bu talep bulunamadı ya da görme yetkin yok.</Text>
        </View>
      </View>
    );
  }

  const durum = durumlar.find((d) => d.kod === talep.durum);
  const gorunurluk = KIM_GOREBILIR_SECENEKLERI.find((s) => s.deger === talep.kimGorebilir);

  return (
    <ScrollView contentContainerStyle={styles.kapsayici}>
      <GeriDugmesi onPress={onGeri} />

      <Text style={styles.takipNo}>{talep.takipNo}</Text>
      <Text style={styles.baslik}>{talep.baslik}</Text>

      <View style={styles.durumKutusu}>
        <Text style={styles.durumAd}>{durum?.ad ?? talep.durum}</Text>
        {durum && <Text style={styles.durumAciklama}>{durum.aciklama}</Text>}
      </View>

      <Alan etiket="Açıklama">
        <Text style={styles.deger}>{talep.aciklama}</Text>
      </Alan>
      <Alan etiket="Tür">
        <Text style={styles.deger}>{talep.turAdi}</Text>
      </Alan>
      {/* Alt türü olmayan talepte alan hiç görünmez. */}
      {talep.altTurAdi !== null && (
        <Alan etiket="Alt tür">
          <Text style={styles.deger}>{talep.altTurAdi}</Text>
        </Alan>
      )}
      <Alan etiket="Oluşturulma tarihi">
        <Text style={styles.deger}>{tarihYaz(talep.olusturulma)}</Text>
      </Alan>
      <Alan etiket="Kim görebilir?">
        <Text style={styles.deger}>{gorunurluk?.ad ?? talep.kimGorebilir}</Text>
        {gorunurluk && <Text style={styles.ikincil}>{gorunurluk.aciklama}</Text>}
      </Alan>
      <Alan etiket="Üstlenenler">
        {talep.ustlenenler.length > 0 ? (
          talep.ustlenenler.map((ad) => (
            <Text key={ad} style={styles.deger}>
              {ad}
            </Text>
          ))
        ) : (
          <Text style={styles.ikincil}>Henüz üstlenen yok</Text>
        )}
      </Alan>

      {onIptal && <IptalDugmesi onOnay={onIptal} />}
    </ScrollView>
  );
}

// Onay penceresi: "Vazgeç" hiçbir şey yapmaz, "İptal et" talebi iptal eder.
function IptalDugmesi({ onOnay }: { onOnay: () => void }) {
  function onayIste() {
    Alert.alert(
      'Talebi iptal et',
      'Bu talebi iptal etmek istiyor musun? İptal edilen talep sorumluların listesinden kalkar ve bu işlem geri alınamaz.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'İptal et', style: 'destructive', onPress: onOnay },
      ],
    );
  }

  return (
    <Pressable style={styles.iptal} onPress={onayIste} accessibilityRole="button">
      <Text style={styles.iptalYazi}>Talebi iptal et</Text>
    </Pressable>
  );
}

function GeriDugmesi({ onPress }: { onPress: () => void }) {
  return (
    <Pressable style={styles.geri} onPress={onPress} accessibilityRole="button">
      <Text style={styles.geriYazi}>‹ Taleplerim</Text>
    </Pressable>
  );
}

function Alan({ etiket, children }: { etiket: string; children: ReactNode }) {
  return (
    <View style={styles.alan}>
      <Text style={styles.etiket}>{etiket}</Text>
      {children}
    </View>
  );
}

const MAVI = '#1565c0';

const styles = StyleSheet.create({
  kapsayici: { flexGrow: 1, padding: 16, gap: 8 },
  geri: { alignSelf: 'flex-start', paddingVertical: 4 },
  geriYazi: { fontSize: 16, color: MAVI },
  takipNo: {
    alignSelf: 'flex-start',
    fontSize: 12,
    color: '#555',
    backgroundColor: '#eee',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 8,
  },
  baslik: { fontSize: 22, fontWeight: '700' },
  durumKutusu: { backgroundColor: '#e3f2fd', borderRadius: 8, padding: 10, gap: 2 },
  durumAd: { fontSize: 15, fontWeight: '700', color: MAVI },
  durumAciklama: { fontSize: 13, color: '#333' },
  alan: { marginTop: 8, gap: 2 },
  etiket: { fontSize: 13, fontWeight: '600', color: '#666' },
  deger: { fontSize: 15 },
  ikincil: { fontSize: 13, color: '#666' },
  iptal: {
    marginTop: 24,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#c62828',
    alignItems: 'center',
  },
  iptalYazi: { fontSize: 15, fontWeight: '600', color: '#c62828' },
  yok: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  yokBaslik: { fontSize: 18, fontWeight: '700' },
  yokAciklama: { fontSize: 14, color: '#555', textAlign: 'center' },
});
