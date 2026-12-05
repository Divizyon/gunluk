import type { Gorunurluk, KayitTuru } from './kayit-tipleri';

// Etiket metinleri ClickUp tanımlarından: GNL-1.3 (tür) ve GNL-1.8 (görünürlük).
// Etiketin görsel bileşenini 24 · GNL-1.3-T3 (tür) ve 27 · GNL-1.8-T3 (görünürlük) yapacak;
// bu harita o task'lara kadar kartın düz metin göstermesi içindir.
export const TUR_ADLARI: Record<KayitTuru, string> = {
  yapilan_is: 'Yapılan iş',
  deneyim: 'Deneyim',
  etkilesim: 'Etkileşim',
  ani: 'Anı',
  ogrenme: 'Öğrenme',
};

export const GORUNURLUK_ADLARI: Record<Gorunurluk, string> = {
  ozel: 'Özel',
  ekip: 'Ekip',
  program: 'Program',
};

/** Görünürlüğün kimleri kapsadığı (GNL-1.8 AC1); detay ekranında etiketin yanında gösterilir. */
export const GORUNURLUK_ACIKLAMALARI: Record<Gorunurluk, string> = {
  ozel: 'Sen, mentorun ve program ekibi görür',
  ekip: 'Ekibin ve mentorun görür',
  program: 'Giriş yapmış herkes görür',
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
