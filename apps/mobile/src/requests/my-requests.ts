// Taleplerim listesi ve talep detayının kullandığı tipler.
// Veriler my-requests-query.ts (liste) ve request-detail-query.ts (detay) ile veritabanından gelir.

import type { Audience } from './audience';

export type RequestSummary = {
  id: string;
  trackingNo: string;
  title: string;
  typeName: string;
  // gunluk.request_statuses kodu (open, claimed, answered, closed, cancelled)
  status: string;
  // Durumun adı ve kısa açıklaması tablodan gelir (ör. "Açık", "Sorumlu bekleniyor").
  statusLabel: string;
  statusDescription: string;
  // ISO 8601 tarih metni (veritabanındaki updated_at)
  updatedAt: string;
};

// Talep detayı (GNL-2.6-T3): listedeki özetin üstüne detayda görünen alanlar.
export type RequestDetails = RequestSummary & {
  description: string;
  subtypeName: string | null;
  // ISO 8601 tarih metni (veritabanındaki created_at)
  createdAt: string;
  audience: Audience;
  // Talebi üstlenen sorumluların adları (request_claims)
  claimedBy: string[];
  // Talep sahibinin kullanıcı kimliği (requests.user_id)
  ownerId: string;
  // Sahipten başka biri mesaj yazdı mı? (request_messages'tan hesaplanır; tabloda sütun yok.)
  // Üstlenmek yanıt sayılmaz. "İptal et" ilk yanıttan sonra görünmez (GNL-2.4).
  hasFirstReply: boolean;
};
