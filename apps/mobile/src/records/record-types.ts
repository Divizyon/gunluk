// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu dosya onlara bağlanır.
// Değerler divizyon-veri migration'larından: gunluk.entry_kind (20261208130200_gunluk_kayit) ve
// gunluk.entry_visibility (20261209010000_gunluk_kayit_gorunurluk, PO revizyonu 5 Aralık).
// Kod adları İngilizce olduğu için veritabanı değerleri olduğu gibi kullanılır; ekrandaki Türkçe
// etiketler ayrı bir haritada durur.

import type { ImageSourcePropType } from 'react-native';

/** Günün işi, Deneyim, Kazanım */
export const RECORD_KINDS = ['work_done', 'experience', 'learning'] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

/** Kişi bazında, Squad bazında, Program */
export const RECORD_VISIBILITIES = ['people', 'squad', 'program'] as const;
export type RecordVisibility = (typeof RECORD_VISIBILITIES)[number];

/** Kayıtlarım listesinde bir kartın ihtiyaç duyduğu alanlar. */
export type RecordSummary = {
  id: string;
  /** Kaydın ait olduğu gün, YYYY-MM-DD. */
  recordDate: string;
  /** Oluşturulma anı, ISO 8601. Aynı gündeki kayıtları sıralamak için. */
  createdAt: string;
  /** Program günü sırası; program dışı günde null. */
  programDay: number | null;
  kind: RecordKind;
  visibility: RecordVisibility;
  body: string;
};

/** Kayda ait bir görsel. Gerçekte özel bucket'tan imzalı URL ({ uri }) ile gelir. */
export type RecordImage = {
  id: string;
  source: ImageSourcePropType;
};

/** Kayıt detay ekranının ihtiyaç duyduğu alanlar (21 · GNL-1.10-T3). */
export type RecordDetail = RecordSummary & {
  images: RecordImage[];
};

/** İmleç tabanlı sayfalamanın bir sayfası. `nextCursor` null ise başka sayfa yoktur. */
export type RecordPage = {
  records: RecordSummary[];
  nextCursor: string | null;
};
