// Talep formunun kullandığı tipler ve sınırlar tek yerde durur.
// Tür ve alt tür listesi koda yazılmaz, gunluk.request_types / request_subtypes tablolarından okunur
// (GNL-2.1-T1, AC2): bkz. request-types-query.ts.

export type TalepAltTuru = {
  id: string;
  ad: string;
};

export type TalepTuru = {
  // request_types.id (uuid)
  id: string;
  // request_types.code, örn. project_proposal. Ekranda gösterilmez; türe özel davranış buna bakar.
  kod: string;
  ad: string;
  // Alt türü olmayan türde boş dizi: formda "Alt tür" alanı hiç görünmez.
  altTurler: TalepAltTuru[];
};

// Veritabanındaki sınırlarla aynı (gunluk.requests: title ≤ 120, description ≤ 3000).
export const BASLIK_EN_FAZLA = 120;
export const ACIKLAMA_EN_FAZLA = 3000;

// GEÇİCİ DENEME VERİSİ: dev Supabase'de gunluk şeması API'ye açılana kadar formu telefonda denemek için.
// Ekrandaki turuncu "Deneme" düğmesi kullanır; gerçek liste tablodan gelir. Şema açılınca kalkar.
export const ORNEK_TALEP_TURLERI: TalepTuru[] = [
  {
    id: 'ornek-tur-1',
    kod: 'tech_support',
    ad: 'Örnek tür 1 (alt türlü)',
    altTurler: [
      { id: 'ornek-alt-tur-1a', ad: 'Örnek alt tür 1A' },
      { id: 'ornek-alt-tur-1b', ad: 'Örnek alt tür 1B' },
    ],
  },
  { id: 'ornek-tur-2', kod: 'project_proposal', ad: 'Örnek tür 2 (alt türsüz)', altTurler: [] },
];
