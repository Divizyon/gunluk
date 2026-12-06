// Taleplerim listesinin kullandığı sabitler tek yerde durur.
// Durumlar divizyon-veri'deki gunluk.request_statuses tablosuyla aynıdır (GNL-2.1-T1);
// tablo ve Supabase istemcisi hazır olunca bu liste tablodan okunacak.
// Örnek talepler SAHTE veridir; gerçek talepler GNL-2.6-T1 ile gelecek.

import type { KimGorebilir } from './audience';

export type TalepDurumKodu = 'open' | 'claimed' | 'answered' | 'closed' | 'cancelled';

export type TalepDurumu = {
  kod: TalepDurumKodu;
  ad: string;
  aciklama: string;
};

export const TALEP_DURUMLARI: TalepDurumu[] = [
  { kod: 'open', ad: 'Açık', aciklama: 'Sorumlu bekleniyor' },
  { kod: 'claimed', ad: 'Üstlenildi', aciklama: 'İnceleniyor' },
  { kod: 'answered', ad: 'Yanıtlandı', aciklama: 'Yanıt geldi' },
  { kod: 'closed', ad: 'Kapandı', aciklama: 'Sonuçlandı' },
  { kod: 'cancelled', ad: 'İptal edildi', aciklama: 'Talebi iptal ettiniz' },
];

export type TalepOzeti = {
  id: string;
  takipNo: string;
  baslik: string;
  turAdi: string;
  durum: TalepDurumKodu;
  // ISO 8601 tarih metni (veritabanındaki updated_at)
  sonGuncelleme: string;
};

// Talep detayı (GNL-2.6-T3): listedeki özetin üstüne detayda görünen alanlar.
export type TalepDetayi = TalepOzeti & {
  aciklama: string;
  altTurAdi: string | null;
  // ISO 8601 tarih metni (veritabanındaki created_at)
  olusturulma: string;
  kimGorebilir: KimGorebilir;
  // Talebi üstlenen sorumluların adları (request_claims)
  ustlenenler: string[];
  // Talep sahibinin kullanıcı kimliği (requests.user_id)
  sahipId: string;
  // Sahipten başka biri mesaj yazdı mı? (request_messages'tan hesaplanır; tabloda sütun yok.)
  // Üstlenmek yanıt sayılmaz. "Düzenle" ve "İptal et" ilk yanıttan sonra görünmez (GNL-2.4).
  ilkYanitGeldi: boolean;
};

// Örnek taleplerin sahibi. Gerçek veride sahip requests.user_id, kullanıcı oturumdan gelir.
export const ORNEK_KULLANICI_ID = 'ornek-kullanici';

export const ORNEK_TALEPLER: TalepDetayi[] = [
  {
    id: 'ornek-talep-1',
    takipNo: 'TLP-00001',
    baslik: 'Örnek talep 1',
    turAdi: 'Örnek tür 1',
    altTurAdi: 'Örnek alt tür 1A',
    durum: 'closed',
    sonGuncelleme: '2026-11-28T09:15:00Z',
    olusturulma: '2026-11-25T11:00:00Z',
    aciklama: 'Örnek talep 1 için yazılmış örnek açıklama metni.',
    kimGorebilir: 'responsible_only',
    ustlenenler: ['Örnek sorumlu A'],
    sahipId: ORNEK_KULLANICI_ID,
    ilkYanitGeldi: true,
  },
  {
    id: 'ornek-talep-2',
    takipNo: 'TLP-00002',
    baslik: 'Örnek talep 2',
    turAdi: 'Örnek tür 2',
    altTurAdi: null,
    durum: 'answered',
    sonGuncelleme: '2026-12-03T14:40:00Z',
    olusturulma: '2026-12-01T09:30:00Z',
    aciklama: 'Örnek talep 2 için yazılmış örnek açıklama metni.',
    kimGorebilir: 'program',
    ustlenenler: ['Örnek sorumlu B', 'Örnek sorumlu C'],
    sahipId: ORNEK_KULLANICI_ID,
    ilkYanitGeldi: true,
  },
  {
    id: 'ornek-talep-3',
    takipNo: 'TLP-00003',
    baslik: 'Örnek talep 3',
    turAdi: 'Örnek tür 1',
    altTurAdi: null,
    durum: 'claimed',
    sonGuncelleme: '2026-12-04T08:05:00Z',
    olusturulma: '2026-12-03T17:20:00Z',
    aciklama: 'Örnek talep 3 için yazılmış örnek açıklama metni.',
    kimGorebilir: 'responsible_only',
    ustlenenler: ['Örnek sorumlu A'],
    sahipId: ORNEK_KULLANICI_ID,
    ilkYanitGeldi: false,
  },
  {
    id: 'ornek-talep-4',
    takipNo: 'TLP-00004',
    baslik: 'Örnek talep 4, uzun başlığın nasıl göründüğünü denemek için yazılmış bir başlık',
    turAdi: 'Örnek tür 3',
    altTurAdi: 'Örnek alt tür 3A',
    durum: 'open',
    sonGuncelleme: '2026-12-05T10:30:00Z',
    olusturulma: '2026-12-05T10:30:00Z',
    aciklama: 'Örnek talep 4 için yazılmış örnek açıklama metni.',
    kimGorebilir: 'program',
    ustlenenler: [],
    sahipId: ORNEK_KULLANICI_ID,
    ilkYanitGeldi: false,
  },
  {
    id: 'ornek-talep-5',
    takipNo: 'TLP-00005',
    baslik: 'Örnek talep 5',
    turAdi: 'Örnek tür 4',
    altTurAdi: null,
    durum: 'cancelled',
    sonGuncelleme: '2026-11-20T16:00:00Z',
    olusturulma: '2026-11-18T13:45:00Z',
    aciklama: 'Örnek talep 5 için yazılmış örnek açıklama metni.',
    kimGorebilir: 'responsible_only',
    ustlenenler: [],
    sahipId: ORNEK_KULLANICI_ID,
    ilkYanitGeldi: false,
  },
  {
    // Üstlenilmiş ve sorumlu yanıt yazmış: "İptal et" görünmemeli.
    id: 'ornek-talep-6',
    takipNo: 'TLP-00006',
    baslik: 'Örnek talep 6',
    turAdi: 'Örnek tür 2',
    altTurAdi: null,
    durum: 'claimed',
    sonGuncelleme: '2026-12-05T15:10:00Z',
    olusturulma: '2026-12-04T12:00:00Z',
    aciklama: 'Örnek talep 6 için yazılmış örnek açıklama metni.',
    kimGorebilir: 'responsible_only',
    ustlenenler: ['Örnek sorumlu B'],
    sahipId: ORNEK_KULLANICI_ID,
    ilkYanitGeldi: true,
  },
];
