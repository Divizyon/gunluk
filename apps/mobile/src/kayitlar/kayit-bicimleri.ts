import type { Gorunurluk, KayitTuru } from './kayit-tipleri';

// Etiket metinleri: tür divizyon-veri gunluk.entry_kind yorumlarından (Günün işi, Deneyim, Kazanım),
// görünürlük 06 · GNL-1.8-T1 AC1'den (PO revizyonu, 5 Aralık).
// Etiketin görsel bileşenini 24 · GNL-1.3-T3 (tür) ve 27 · GNL-1.8-T3 (görünürlük) yapacak;
// bu harita o task'lara kadar kartın düz metin göstermesi içindir.
export const TUR_ADLARI: Record<KayitTuru, string> = {
  gunun_isi: 'Günün işi',
  deneyim: 'Deneyim',
  kazanim: 'Kazanım',
};

export const GORUNURLUK_ADLARI: Record<Gorunurluk, string> = {
  kisi: 'Kişi bazında',
  squad: 'Squad bazında',
  program: 'Program',
};

/** Görünürlüğün kimleri kapsadığı (GNL-1.8 AC1); detay ekranında etiketin yanında gösterilir. */
export const GORUNURLUK_ACIKLAMALARI: Record<Gorunurluk, string> = {
  kisi: 'Seçtiğin kişiler görür',
  squad: "Seçtiğin squad'lardaki herkes görür",
  program: 'Programa erişimi olan herkes görür',
};

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** "2026-12-05" → "5 Ara 2026". Cihazın Intl desteğine bağlı kalmamak için elle biçimlenir. */
export function kayitTarihiBicimle(kayitTarihi: string): string {
  const [yil, ay, gun] = kayitTarihi.split('-').map(Number);
  return `${gun} ${AYLAR[ay - 1]} ${yil}`;
}

/** 12 → "12. gün". Program dışı gün (null) için etiket 23 · GNL-1.2-T4'te eklenecek. */
export function programGunuBicimle(programGunu: number | null): string | null {
  return programGunu === null ? null : `${programGunu}. gün`;
}
