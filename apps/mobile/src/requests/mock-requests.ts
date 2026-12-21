// Örnek talepler (yerel tasarım çalışması): liste dolu hâliyle görülebilsin diye. Adlar uydurmadır, gerçek kişi
// değildir; veritabanına yazılmaz. Dev'e gitmeden kapatılır (MOCK_REQUESTS).
import type { RequestListItem } from './my-requests';

export const MOCK_REQUESTS = true;
export const MOCK_REQUEST_PREFIX = 'mock-request-';

export type Seed = {
  typeName: string;
  status: string;
  statusLabel: string;
  title: string;
  minutesAgo: number;
  mine: boolean;
  owner: string;
  claimedBy?: string[];
};

const SEEDS: Seed[] = [
  { typeName: 'Ekipman desteği', status: 'open', statusLabel: 'Açık', title: 'Toplantı odasındaki ekran HDMI almıyor', minutesAgo: 25, mine: true, owner: 'Sen' },
  { typeName: 'Proje önerisi', status: 'claimed', statusLabel: 'Üstlenildi', title: 'Squad’lar arası haftalık demo günü', minutesAgo: 140, mine: false, owner: 'Arda Kılıç', claimedBy: ['Melis Tan'] },
  { typeName: 'Program ve mentorluk', status: 'answered', statusLabel: 'Yanıtlandı', title: 'Mentor görüşmesini perşembeye alabilir miyiz?', minutesAgo: 60 * 20, mine: true, owner: 'Sen', claimedBy: ['Onur Demirtaş'] },
  { typeName: 'Mekân ve operasyon', status: 'open', statusLabel: 'Açık', title: 'Mutfaktaki kahve makinesi arızalı', minutesAgo: 60 * 26, mine: false, owner: 'Zeynep Ateş' },
  { typeName: 'Teknik destek', status: 'closed', statusLabel: 'Kapandı', title: 'VPN bağlantısı sürekli kopuyor', minutesAgo: 60 * 50, mine: false, owner: 'Kerem Uslu', claimedBy: ['Nisa Ergin'] },
];

/** Örnek talep mi? Detay, sohbet ve işlemler bu kimlikte veritabanına gitmez, yerel veriyle çalışır. */
export function isMockRequestId(id: string | null | undefined): boolean {
  return typeof id === 'string' && id.startsWith(MOCK_REQUEST_PREFIX);
}

/** Uygulama açıkken örnek talebe yapılan durum değişiklikleri (kapat, yeniden aç); yeniden başlayınca sıfırlanır. */
const statusOverrides = new Map<string, { status: string; at: string }>();

export const MOCK_STATUS_LABELS: Record<string, string> = {
  open: 'Açık',
  claimed: 'Üstlenildi',
  answered: 'Yanıtlandı',
  closed: 'Kapandı',
  cancelled: 'İptal edildi',
};

export function setMockRequestStatus(id: string, status: string): void {
  statusOverrides.set(id, { status, at: new Date().toISOString() });
}

export function mockRequestStatusOverride(id: string): { status: string; at: string } | undefined {
  return statusOverrides.get(id);
}

/** Seed'in ham bilgisi (detay ekranı başlık, sahip ve üstlenenleri buradan alır). */
export function mockRequestSeed(id: string): (Seed & { index: number }) | null {
  const index = Number(id.slice(MOCK_REQUEST_PREFIX.length)) - 1;
  const seed = SEEDS[index];
  return seed ? { ...seed, index } : null;
}

export function mockRequests(now: number): RequestListItem[] {
  return SEEDS.map((seed, index) => {
    const at = new Date(now - seed.minutesAgo * 60000).toISOString();
    const override = statusOverrides.get(`${MOCK_REQUEST_PREFIX}${index + 1}`);
    return {
      id: `${MOCK_REQUEST_PREFIX}${index + 1}`,
      trackingNo: `TLP-${String(101 + index).padStart(5, '0')}`,
      title: seed.title,
      typeName: seed.typeName,
      status: override?.status ?? seed.status,
      statusLabel: override ? (MOCK_STATUS_LABELS[override.status] ?? seed.statusLabel) : seed.statusLabel,
      statusDescription: '',
      updatedAt: override?.at ?? at,
      createdAt: at,
      isMine: seed.mine,
      ownerName: seed.owner,
      claimedBy: seed.claimedBy ?? [],
    };
  });
}

/** Özetteki sayılara örnekler de eklenir ("6 talep · 4 açık"). */
export function mockRequestCounts(now: number): { total: number; open: number } {
  const all = mockRequests(now);
  return { total: all.length, open: all.filter((request) => request.status !== 'closed').length };
}
