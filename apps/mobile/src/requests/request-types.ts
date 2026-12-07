// Talep formunun kullandığı tipler ve sınırlar tek yerde durur.
// Tür ve alt tür listesi koda yazılmaz, gunluk.request_types / request_subtypes tablolarından okunur
// (GNL-2.1-T1, AC2): bkz. request-types-query.ts.

export type RequestSubtype = {
  id: string;
  name: string;
};

export type RequestType = {
  // request_types.id (uuid)
  id: string;
  // request_types.code, örn. project_proposal. Ekranda gösterilmez; türe özel davranış buna bakar.
  code: string;
  name: string;
  // Alt türü olmayan türde boş dizi: formda "Alt tür" alanı hiç görünmez.
  subtypes: RequestSubtype[];
};

// Veritabanındaki sınırlarla aynı (gunluk.requests: title ≤ 120, description ≤ 3000).
export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 3000;

// GEÇİCİ DENEME VERİSİ: dev Supabase'de gunluk şeması API'ye açılana kadar formu telefonda denemek için.
// Ekrandaki turuncu "Deneme" düğmesi kullanır; gerçek liste tablodan gelir. Şema açılınca kalkar.
export const SAMPLE_REQUEST_TYPES: RequestType[] = [
  {
    id: 'ornek-tur-1',
    code: 'tech_support',
    name: 'Örnek tür 1 (alt türlü)',
    subtypes: [
      { id: 'ornek-alt-tur-1a', name: 'Örnek alt tür 1A' },
      { id: 'ornek-alt-tur-1b', name: 'Örnek alt tür 1B' },
    ],
  },
  { id: 'ornek-tur-2', code: 'project_proposal', name: 'Örnek tür 2 (alt türsüz)', subtypes: [] },
];
