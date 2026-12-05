// Talep formunun kullandığı sabitler tek yerde durur.
// Tür listesi divizyon-veri'deki gunluk.request_types başlangıç verisiyle aynıdır (GNL-2.1-T1,
// migration 20261208100000_gunluk_katalog_verisi.sql). İsimler kesin değil, admin sonradan değiştirir;
// Supabase istemcisi hazır olunca bu liste tablodan okunacak ve bu sabit kalkacak.

export type TalepAltTuru = {
  id: string;
  ad: string;
};

export type TalepTuru = {
  // Tabloda id bir uuid'dir ve istemci onu bilemez; tablodan okumaya geçene kadar
  // türün sabit kodu (request_types.code) kimlik olarak kullanılır.
  id: string;
  ad: string;
  // Başlangıç verisinde hiçbir türün alt türü yok (request_subtypes boş). Alt tür eklenince
  // formda kendiliğinden "Alt tür" alanı çıkar.
  altTurler: TalepAltTuru[];
};

export const TALEP_TURLERI: TalepTuru[] = [
  { id: 'tech_support', ad: 'Teknik destek', altTurler: [] },
  { id: 'project_proposal', ad: 'Proje önerisi', altTurler: [] },
  { id: 'program_mentoring', ad: 'Program ve mentorluk', altTurler: [] },
  { id: 'venue_operations', ad: 'Mekân ve operasyon', altTurler: [] },
  { id: 'other', ad: 'Diğer', altTurler: [] },
];

// Veritabanındaki sınırlarla aynı (gunluk.requests: title ≤ 120, description ≤ 3000).
export const BASLIK_EN_FAZLA = 120;
export const ACIKLAMA_EN_FAZLA = 3000;
