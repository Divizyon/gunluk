// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu dosya onlara bağlanır.
// Değerler divizyon-veri migration'larından: gunluk.entry_kind (20261208130200_gunluk_kayit; interaction ve memory
// 20261209282200_gunluk_kayit_turu ile eklendi, divizyon-veri #84).
// Görünürlük yok: PO revizyonu (6 Aralık, GNL-1.8) ile kişi/squad kapsamı kaldırıldı, programa kayıtlı
// herkes her kaydı görür; kartta kapsam etiketi gösterilmez.
// Kod adları İngilizce olduğu için veritabanı değerleri olduğu gibi kullanılır; ekrandaki Türkçe
// etiketler ayrı bir haritada durur.

import type { ImageSourcePropType } from 'react-native';

/** Yapılan iş, Deneyim, Etkileşim, Anı, Öğrenme. Sıra veritabanındaki gibi (GNL-1.3). */
export const RECORD_KINDS = ['work_done', 'experience', 'interaction', 'memory', 'learning'] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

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
  body: string;
  /** Son düzenlenme anı (ISO 8601); hiç düzenlenmediyse null (32 · GNL-1.12-T3). */
  editedAt: string | null;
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
