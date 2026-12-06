// Kayıt türleri (GNL-1.3-T2). `value` veritabanındaki gunluk.entry_kind enum'uyla birebir aynıdır
// (divizyon-veri, 04 · GNL-1.3-T1); `label` ekran metnidir. Sıra tasarımdaki sıradır.
// Veritabanından üretilen tipler packages/shared'a gelince bu liste oradaki enum'dan türetilir.

export const ENTRY_KINDS = [
  { value: 'work_done', label: 'Yapılan iş' },
  { value: 'experience', label: 'Deneyim' },
  { value: 'interaction', label: 'Etkileşim' },
  { value: 'memory', label: 'Anı' },
  { value: 'learning', label: 'Öğrenme' },
] as const;

export type EntryKind = (typeof ENTRY_KINDS)[number]['value'];
