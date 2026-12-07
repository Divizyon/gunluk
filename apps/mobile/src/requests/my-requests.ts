// Taleplerim listesinin kullandığı sabitler tek yerde durur.
// Durumlar divizyon-veri'deki gunluk.request_statuses tablosuyla aynıdır (GNL-2.1-T1);
// tablo ve Supabase istemcisi hazır olunca bu liste tablodan okunacak.
// Örnek talepler SAHTE veridir; gerçek talepler GNL-2.6-T1 ile gelecek.

import type { Audience } from './audience';

export type RequestStatusCode = 'open' | 'claimed' | 'answered' | 'closed' | 'cancelled';

export type RequestStatus = {
  code: RequestStatusCode;
  label: string;
  description: string;
};

export const REQUEST_STATUSES: RequestStatus[] = [
  { code: 'open', label: 'Açık', description: 'Sorumlu bekleniyor' },
  { code: 'claimed', label: 'Üstlenildi', description: 'İnceleniyor' },
  { code: 'answered', label: 'Yanıtlandı', description: 'Yanıt geldi' },
  { code: 'closed', label: 'Kapandı', description: 'Sonuçlandı' },
  { code: 'cancelled', label: 'İptal edildi', description: 'Talebi iptal ettiniz' },
];

export type RequestSummary = {
  id: string;
  trackingNo: string;
  title: string;
  typeName: string;
  status: RequestStatusCode;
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
  // Üstlenmek yanıt sayılmaz. "Düzenle" ve "İptal et" ilk yanıttan sonra görünmez (GNL-2.4).
  hasFirstReply: boolean;
};

// Örnek taleplerin sahibi. Gerçek veride sahip requests.user_id, kullanıcı oturumdan gelir.
export const SAMPLE_USER_ID = 'ornek-kullanici';

export const SAMPLE_REQUESTS: RequestDetails[] = [
  {
    id: 'ornek-talep-1',
    trackingNo: 'TLP-00001',
    title: 'Örnek talep 1',
    typeName: 'Örnek tür 1',
    subtypeName: 'Örnek alt tür 1A',
    status: 'closed',
    updatedAt: '2026-11-28T09:15:00Z',
    createdAt: '2026-11-25T11:00:00Z',
    description: 'Örnek talep 1 için yazılmış örnek açıklama metni.',
    audience: 'responsible_only',
    claimedBy: ['Örnek sorumlu A'],
    ownerId: SAMPLE_USER_ID,
    hasFirstReply: true,
  },
  {
    id: 'ornek-talep-2',
    trackingNo: 'TLP-00002',
    title: 'Örnek talep 2',
    typeName: 'Örnek tür 2',
    subtypeName: null,
    status: 'answered',
    updatedAt: '2026-12-03T14:40:00Z',
    createdAt: '2026-12-01T09:30:00Z',
    description: 'Örnek talep 2 için yazılmış örnek açıklama metni.',
    audience: 'program',
    claimedBy: ['Örnek sorumlu B', 'Örnek sorumlu C'],
    ownerId: SAMPLE_USER_ID,
    hasFirstReply: true,
  },
  {
    id: 'ornek-talep-3',
    trackingNo: 'TLP-00003',
    title: 'Örnek talep 3',
    typeName: 'Örnek tür 1',
    subtypeName: null,
    status: 'claimed',
    updatedAt: '2026-12-04T08:05:00Z',
    createdAt: '2026-12-03T17:20:00Z',
    description: 'Örnek talep 3 için yazılmış örnek açıklama metni.',
    audience: 'responsible_only',
    claimedBy: ['Örnek sorumlu A'],
    ownerId: SAMPLE_USER_ID,
    hasFirstReply: false,
  },
  {
    id: 'ornek-talep-4',
    trackingNo: 'TLP-00004',
    title: 'Örnek talep 4, uzun başlığın nasıl göründüğünü denemek için yazılmış bir başlık',
    typeName: 'Örnek tür 3',
    subtypeName: 'Örnek alt tür 3A',
    status: 'open',
    updatedAt: '2026-12-05T10:30:00Z',
    createdAt: '2026-12-05T10:30:00Z',
    description: 'Örnek talep 4 için yazılmış örnek açıklama metni.',
    audience: 'program',
    claimedBy: [],
    ownerId: SAMPLE_USER_ID,
    hasFirstReply: false,
  },
  {
    id: 'ornek-talep-5',
    trackingNo: 'TLP-00005',
    title: 'Örnek talep 5',
    typeName: 'Örnek tür 4',
    subtypeName: null,
    status: 'cancelled',
    updatedAt: '2026-11-20T16:00:00Z',
    createdAt: '2026-11-18T13:45:00Z',
    description: 'Örnek talep 5 için yazılmış örnek açıklama metni.',
    audience: 'responsible_only',
    claimedBy: [],
    ownerId: SAMPLE_USER_ID,
    hasFirstReply: false,
  },
  {
    // Üstlenilmiş ve sorumlu yanıt yazmış: "İptal et" görünmemeli.
    id: 'ornek-talep-6',
    trackingNo: 'TLP-00006',
    title: 'Örnek talep 6',
    typeName: 'Örnek tür 2',
    subtypeName: null,
    status: 'claimed',
    updatedAt: '2026-12-05T15:10:00Z',
    createdAt: '2026-12-04T12:00:00Z',
    description: 'Örnek talep 6 için yazılmış örnek açıklama metni.',
    audience: 'responsible_only',
    claimedBy: ['Örnek sorumlu B'],
    ownerId: SAMPLE_USER_ID,
    hasFirstReply: true,
  },
];
