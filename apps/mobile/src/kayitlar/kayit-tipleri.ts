// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu dosya onlara bağlanır.
// Değerler ClickUp tanımlarından alındı: kayit_turu (GNL-1.3-T1), gorunurluk (GNL-1.8-T1),
// program günü ve program dışı (GNL-1.2-T2). Veritabanı alanlarıyla eşleme kayitlarim-sorgusu.ts'te.

import type { ImageSourcePropType } from 'react-native';

export type KayitTuru = 'yapilan_is' | 'deneyim' | 'etkilesim' | 'ani' | 'ogrenme';

export type Gorunurluk = 'ozel' | 'ekip' | 'program';

/** Kayıtlarım listesinde bir kartın ihtiyaç duyduğu alanlar. */
export type KayitOzeti = {
  id: string;
  /** Kaydın ait olduğu gün, YYYY-MM-DD. */
  kayitTarihi: string;
  /** Oluşturulma anı, ISO 8601. Aynı gündeki kayıtları sıralamak için. */
  olusturulma: string;
  /** Program günü sırası; program dışı günde null. */
  programGunu: number | null;
  tur: KayitTuru;
  gorunurluk: Gorunurluk;
  metin: string;
};

/** Kayda ait bir görsel. Gerçekte özel bucket'tan imzalı URL ({ uri }) ile gelir. */
export type KayitGorseli = {
  id: string;
  kaynak: ImageSourcePropType;
};

/** Kayıt detay ekranının ihtiyaç duyduğu alanlar (21 · GNL-1.10-T3). */
export type KayitDetayi = KayitOzeti & {
  gorseller: KayitGorseli[];
};

/** İmleç tabanlı sayfalamanın bir sayfası. `sonrakiImlec` null ise başka sayfa yoktur. */
export type KayitSayfasi = {
  kayitlar: KayitOzeti[];
  sonrakiImlec: string | null;
};
