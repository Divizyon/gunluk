// Örnek taleplerin detayı, ataması ve sohbeti (yerel tasarım çalışması, 20 Aralık): listedeki örnek talepler
// açılabilsin, detay ve sohbet dolu hâliyle görülebilsin diye. Adlar uydurmadır; veritabanına yazılmaz.
// Gönderilen mesajlar ve durum değişiklikleri yalnız uygulama açıkken bellekte durur. Dev'e gitmeden
// MOCK_REQUESTS ile birlikte kapatılır.
import type { RequestDetails } from './my-requests';
import type { RequestAssignment } from './request-assignment-query';
import type { RequestMessage, RequestMessages } from './messages/request-messages-query';
import type { Resolution } from './resolutions-query';
import { MOCK_STATUS_LABELS, mockRequestSeed, mockRequestStatusOverride, setMockRequestStatus } from './mock-requests';

const STATUS_DESCRIPTIONS: Record<string, string> = {
  open: 'Sorumlu bekleniyor',
  claimed: 'İnceleniyor',
  answered: 'Yanıt geldi',
  closed: 'Sonuçlandı',
  cancelled: 'Talebi iptal ettiniz',
};

type Line = { from: 'me' | string; role: string; minutesAfter: number; body: string; resolution?: boolean };

type Extra = {
  description: string;
  subtypeName: string | null;
  audience: 'responsible_only' | 'program';
  groupName: string | null;
  chat: Line[];
};

// Sıra mock-requests.ts'teki SEEDS ile aynı.
const EXTRAS: Extra[] = [
  {
    description:
      'Küçük toplantı odasındaki ekran laptoptan görüntü almıyor; iki farklı kabloyla denedim. Yarın 14:00’te squad demomuz var, ona kadar bakılabilirse çok iyi olur.',
    subtypeName: 'Ekran ve projeksiyon',
    audience: 'responsible_only',
    groupName: 'Operasyon ekibi',
    chat: [{ from: 'me', role: 'owner', minutesAfter: 2, body: 'Ekranın arkasındaki adaptörü de denedim, değişen bir şey olmadı.' }],
  },
  {
    description:
      'Her cuma squad’lar 10’ar dakikalık kısa demolar yapsın istiyoruz. Böylece birbirimizin ne üzerinde çalıştığını görür, erken geri bildirim alırız.',
    subtypeName: null,
    audience: 'program',
    groupName: 'Program ekibi',
    chat: [
      { from: 'Melis Tan', role: 'program_ekibi', minutesAfter: 40, body: 'Güzel fikir! Cuma 16:00 uygun mu, Sprint Odası’nı ayırabiliriz.' },
      { from: 'Arda Kılıç', role: 'owner', minutesAfter: 55, body: 'Bizim için uygun. İlk hafta sırayı biz başlatabiliriz.' },
    ],
  },
  {
    description:
      'Bu haftaki mentor görüşmemiz çarşamba 15:00’te ama o saatte sprint değerlendirmemiz var. Perşembe aynı saate alabilir miyiz?',
    subtypeName: 'Mentor görüşmesi',
    audience: 'responsible_only',
    groupName: 'Program ekibi',
    chat: [
      { from: 'me', role: 'owner', minutesAfter: 1, body: 'Perşembe olmazsa cuma sabahı da olur.' },
      { from: 'Onur Demirtaş', role: 'mentor', minutesAfter: 95, body: 'Merhaba, perşembe 15:00’e aldım. Takvimine davet de gönderdim.', resolution: true },
      { from: 'me', role: 'owner', minutesAfter: 110, body: 'Çok teşekkürler!' },
    ],
  },
  {
    description: 'Mutfaktaki kahve makinesi su haznesi dolu olduğu hâlde “su yok” uyarısı veriyor ve çalışmıyor.',
    subtypeName: null,
    audience: 'program',
    groupName: null,
    chat: [],
  },
  {
    description: 'Evden bağlanırken VPN birkaç dakikada bir kopuyor; yeniden bağlanınca da açık dosyalar kapanıyor.',
    subtypeName: 'Ağ ve VPN',
    audience: 'program',
    groupName: 'Bilgi İşlem',
    chat: [
      { from: 'Nisa Ergin', role: 'program_ekibi', minutesAfter: 30, body: 'VPN istemcisinin yeni sürümünü kurup tekrar dener misin?' },
      { from: 'Kerem Uslu', role: 'owner', minutesAfter: 80, body: 'Kurdum, bir saattir kopmadı.' },
      { from: 'Nisa Ergin', role: 'program_ekibi', minutesAfter: 90, body: 'Harika, sorun istemci sürümündeymiş. Talebi kapatıyorum.', resolution: true },
    ],
  },
];

const ROLE_LABELS: Record<string, string> = {
  owner: 'Talep sahibi',
  program_ekibi: 'Program ekibi',
  mentor: 'Mentor',
};

/** Gönderilen örnek mesajlar (talep kimliği → mesajlar); yalnız bellekte. */
const sentMessages = new Map<string, RequestMessage[]>();

function initialsOf(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase('tr-TR') ?? '')
    .join('');
}

function createdAtOf(minutesAgo: number, now: number): number {
  return now - minutesAgo * 60000;
}

export function mockRequestDetail(id: string, now = Date.now()): RequestDetails | null {
  const seed = mockRequestSeed(id);
  const extra = seed ? EXTRAS[seed.index] : undefined;
  if (!seed || !extra) return null;
  const createdAt = new Date(createdAtOf(seed.minutesAgo, now)).toISOString();
  const override = mockRequestStatusOverride(id);
  const status = override?.status ?? seed.status;
  const statusChangedAt = override?.at ?? createdAt;
  return {
    id,
    trackingNo: `TLP-${String(101 + seed.index).padStart(5, '0')}`,
    title: seed.title,
    typeName: seed.typeName,
    status,
    statusLabel: MOCK_STATUS_LABELS[status] ?? seed.statusLabel,
    statusDescription: STATUS_DESCRIPTIONS[status] ?? '',
    updatedAt: statusChangedAt,
    description: extra.description,
    subtypeName: extra.subtypeName,
    createdAt,
    audience: extra.audience,
    responsibleUserIds: [],
    // Düzenleme ve iptal veritabanı ekranlarına gider; örnekte kapalı.
    canEdit: false,
    typeCode: 'other',
    projectProposal: null,
    isOwner: seed.mine,
    closedAt: status === 'closed' ? statusChangedAt : null,
    statusChangedAt,
  };
}

export function mockRequestAssignment(id: string): RequestAssignment | null {
  const seed = mockRequestSeed(id);
  const extra = seed ? EXTRAS[seed.index] : undefined;
  if (!seed || !extra) return null;
  const firstClaimer = seed.claimedBy?.[0];
  return {
    groupName: extra.groupName,
    assignedUser: firstClaimer ? { name: firstClaimer } : null,
    claimedBy: seed.claimedBy ?? [],
  };
}

export function mockRequestMessages(id: string, userId: string | null, now = Date.now()): RequestMessages {
  const seed = mockRequestSeed(id);
  const extra = seed ? EXTRAS[seed.index] : undefined;
  if (!seed || !extra) return { messages: [], imageUrls: new Map() };
  const start = createdAtOf(seed.minutesAgo, now);
  const base: RequestMessage[] = extra.chat.map((line, index) => {
    const mine = line.from === 'me';
    const name = mine ? 'Sen' : line.from;
    return {
      id: `${id}-m${index + 1}`,
      senderId: mine ? (userId ?? 'me') : `mock-user-${line.from}`,
      senderRole: line.role,
      senderName: name,
      senderInitials: mine ? 'S' : initialsOf(line.from),
      senderAvatarUri: null,
      roleLabel: ROLE_LABELS[line.role] ?? '',
      // Sohbet en fazla şu ana kadar uzanır.
      createdAt: new Date(Math.min(start + line.minutesAfter * 60000, now - 60000)).toISOString(),
      editedAt: null,
      body: line.body,
      attachments: [],
    };
  });
  return { messages: [...base, ...(sentMessages.get(id) ?? [])], imageUrls: new Map() };
}

export function mockRequestResolutions(id: string, now = Date.now()): Resolution[] {
  const seed = mockRequestSeed(id);
  const extra = seed ? EXTRAS[seed.index] : undefined;
  if (!seed || !extra) return [];
  const start = createdAtOf(seed.minutesAgo, now);
  return extra.chat
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => line.resolution && line.from !== 'me')
    .map(({ line, index }) => ({
      id: `${id}-m${index + 1}`,
      body: line.body,
      senderName: line.from,
      senderRole: ROLE_LABELS[line.role] ?? '',
      createdAt: new Date(Math.min(start + line.minutesAfter * 60000, now - 60000)).toISOString(),
    }));
}

/** Örnek talebe mesaj ekler (bellekte); kapalı ya da iptal edilmiş talepte reddeder. */
export function sendMockRequestMessage(id: string, body: string, userId: string | null): 'ok' | 'closed' {
  const detail = mockRequestDetail(id);
  if (!detail || detail.status === 'closed' || detail.status === 'cancelled') return 'closed';
  const list = sentMessages.get(id) ?? [];
  list.push({
    id: `${id}-sent-${list.length + 1}`,
    senderId: userId ?? 'me',
    senderRole: 'owner',
    senderName: 'Sen',
    senderInitials: 'S',
    senderAvatarUri: null,
    roleLabel: ROLE_LABELS.owner,
    createdAt: new Date().toISOString(),
    editedAt: null,
    body: body.trim(),
    attachments: [],
  });
  sentMessages.set(id, list);
  return 'ok';
}

export function closeMockRequest(id: string): void {
  setMockRequestStatus(id, 'closed');
}

export function reopenMockRequest(id: string): void {
  setMockRequestStatus(id, 'open');
}

export function cancelMockRequest(id: string): void {
  setMockRequestStatus(id, 'cancelled');
}
