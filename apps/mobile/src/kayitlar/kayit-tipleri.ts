// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu dosya onlara bağlanır.
// Değerler divizyon-veri migration'larından: gunluk.entry_kind (20261208130200_gunluk_kayit) ve
// gunluk.entry_visibility (20261209010000_gunluk_kayit_gorunurluk, PO revizyonu 5 Aralık).
// Veritabanı adlarıyla eşleme kayitlarim-sorgusu.ts'te.

import type { ImageSourcePropType } from 'react-native';

/** work_done, experience, learning */
export type KayitTuru = 'gunun_isi' | 'deneyim' | 'kazanim';

/** people, squad, program */
export type Gorunurluk = 'kisi' | 'squad' | 'program';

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
