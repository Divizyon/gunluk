import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { RENK } from '../giris/tema';
import type { IconName } from '../ui/Icon';

/**
 * Uygulama içi bildirim kutusu (revizyon 03). YEREL TASARIM PROTOTİPİ: veritabanında bildirim kutusu tablosu henüz yok
 * (divizyon-veri'de açılacak); bildirimler örnek veridir, okundu bilgisi yalnız bu telefonda tutulur.
 * Gerçek tablo gelince yalnız loadInbox ve markAllRead değişir; ekranlar aynı kalır.
 */
export type InboxKind = 'request' | 'record' | 'reminder' | 'studio' | 'live' | 'event';

export type InboxItem = {
  id: string;
  kind: InboxKind;
  title: string;
  body: string;
  /** Kaç dakika önce geldi (örnek veri için; gerçek tabloda created_at). */
  minutesAgo: number;
  /** Dokununca açılacak rota. */
  href: string;
  /** Satırın altında görünen eylem etiketi (ör. "Anlık Akış'ta paylaş"); dokunuş yine href'i açar. */
  action?: string;
};

export const INBOX_KIND_STYLE: Record<InboxKind, { icon: IconName; color: string; soft: string }> = {
  request: { icon: 'requests', color: '#2F7FD0', soft: '#E3EFFB' },
  record: { icon: 'heart', color: '#D2457A', soft: '#FBE6EE' },
  reminder: { icon: 'pencil', color: RENK.aink, soft: RENK.yumusak },
  studio: { icon: 'studio', color: '#7E4FC0', soft: '#EFE7FA' },
  live: { icon: 'camera', color: RENK.aink, soft: RENK.yumusak },
  event: { icon: 'calendar', color: '#23955A', soft: '#E2F4EA' },
};

const MOCK_INBOX: InboxItem[] = [
  {
    id: 'n1',
    kind: 'request',
    title: 'Talebin yanıtlandı',
    body: 'Panele giriş yapamıyorum · Program ekibi bir mesaj yazdı.',
    minutesAgo: 25,
    href: '/requests/5eed5000-0000-4000-8000-0000000000c1',
  },
  {
    id: 'n2',
    kind: 'record',
    title: 'Kaydına 3 tepki geldi',
    body: 'İlk kez ekip önünde demo yaptım…',
    minutesAgo: 140,
    href: '/my-records/5eed5100-0000-4000-8000-000000000009',
  },
  {
    id: 'n3',
    kind: 'reminder',
    title: 'Bugünkü emeğini kaydetmeyi unutma',
    body: 'Bir cümle bile yeter. Kaldığın yerden devam edebilirsin.',
    minutesAgo: 300,
    href: '/create-record',
  },
  // Rezervasyon bildirimleri (revizyon 26). Gönderimi sunucu yapar (Edge Function + zamanlayıcı); bildirimler
  // kapalıysa yalnız bu kutuya yazılır. Burada yalnız kutudaki görünümleri örnek veriyle duruyor.
  {
    id: 'n6',
    kind: 'live',
    title: 'Sprint Odası rezervasyonun başladı',
    body: 'Bugün 14:00–15:00 · O anı bir fotoğrafla paylaş.',
    minutesAgo: 5,
    href: '/live-share',
    action: "Akış'ta paylaş",
  },
  {
    id: 'n7',
    kind: 'studio',
    title: 'Rezervasyon isteğin onaylanmadı',
    body: 'Sprint Odası · Pzt 21 Aralık 10:00–11:00 · Not: Oda o saatte eğitime ayrıldı.',
    minutesAgo: 90,
    href: '/studio',
  },
  {
    id: 'n4',
    kind: 'studio',
    title: 'Rezervasyonun onaylandı',
    body: 'Sprint Odası · Cuma 19 Aralık 14:00–15:00',
    minutesAgo: 60 * 26,
    href: '/studio',
  },
  {
    id: 'n5',
    kind: 'event',
    title: 'Yarın etkinlik var',
    body: 'Demo Day · 10:00, Divizyon Kampüsü',
    minutesAgo: 60 * 30,
    href: '/',
  },
];

/** Bu ilk açılışta okunmuş sayılan örnekler: kutu boş görünmesin, okunmuş satır da görülsün. */
const INITIALLY_READ = ['n4', 'n5'];
const READ_KEY = 'inbox.readIds';

let readIds: Set<string> | null = null;
const listeners = new Set<() => void>();

async function ensureLoaded(): Promise<Set<string>> {
  if (readIds) return readIds;
  try {
    const raw = await AsyncStorage.getItem(READ_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : INITIALLY_READ;
    readIds = new Set(Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : INITIALLY_READ);
  } catch (error) {
    console.error('Bildirim okundu bilgisi okunamadı', error);
    readIds = new Set(INITIALLY_READ);
  }
  return readIds;
}

export function loadInbox(): InboxItem[] {
  return [...MOCK_INBOX].sort((a, b) => a.minutesAgo - b.minutesAgo);
}

/** Şu anki okunmamış kimlikler (bildirimler ekranı açılırken bir kez alınır). */
export async function unreadSnapshot(): Promise<Set<string>> {
  const ids = await ensureLoaded();
  return new Set(MOCK_INBOX.filter((item) => !ids.has(item.id)).map((item) => item.id));
}

export async function markAllRead(): Promise<void> {
  const ids = await ensureLoaded();
  MOCK_INBOX.forEach((item) => ids.add(item.id));
  listeners.forEach((listener) => listener());
  try {
    await AsyncStorage.setItem(READ_KEY, JSON.stringify([...ids]));
  } catch (error) {
    console.error('Bildirim okundu bilgisi kaydedilemedi', error);
  }
}

/** Okunmamış bildirim kimlikleri; kutu açılıp okundu sayılınca bütün dinleyiciler güncellenir. */
export function useUnreadIds(): Set<string> {
  const [unread, setUnread] = useState<Set<string>>(new Set());
  useEffect(() => {
    let alive = true;
    const update = () => {
      void ensureLoaded().then((ids) => {
        if (alive) setUnread(new Set(MOCK_INBOX.filter((item) => !ids.has(item.id)).map((item) => item.id)));
      });
    };
    update();
    listeners.add(update);
    return () => {
      alive = false;
      listeners.delete(update);
    };
  }, []);
  return unread;
}

/** "25 dk", "2 sa", "Dün", "3 gün". */
export function inboxTimeLabel(minutesAgo: number): string {
  if (minutesAgo < 60) return `${minutesAgo} dk`;
  const hours = Math.floor(minutesAgo / 60);
  if (hours < 24) return `${hours} sa`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Dün' : `${days} gün`;
}
