import AsyncStorage from '@react-native-async-storage/async-storage';

import { istanbulDateOf } from '../lib/istanbul-time';
import { MOCK_LIVE_POSTS, mockLivePosts } from './mock-live-posts';

// Anlık Akış paylaşımları (revizyon task 17, yerel prototip). Veritabanında paylaşım tablosu yok; prototipte paylaşımlar
// yalnız bu telefonda tutulur, fotoğraf yüklenmez (telefondaki dosya yolu saklanır). Tablo ve özel bucket gelince
// paylaşım oraya yazılır, Anlık Akış oradan okur.

export type LivePost = {
  id: string;
  /** Telefondaki fotoğraf dosyası. */
  uri: string;
  width: number;
  height: number;
  text: string;
  /** Paylaşıldığı an (ISO). */
  createdAt: string;
  /** Başkasının paylaşımı (örnek akış); yoksa paylaşım oturumdaki kişinindir. */
  author?: { name: string; surname: string; squad: string };
};

/** Paylaşım yazısının sınırı. */
export const LIVE_TEXT_MAX = 140;

const KEY = 'live.posts.v1';
const KEEP = 100;
const listeners = new Set<() => void>();

export function onLivePostsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** En yeniden eskiye. */
export async function loadLivePosts(): Promise<LivePost[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as LivePost[];
  } catch (error) {
    console.error('Anlık paylaşımlar okunamadı', error);
    await AsyncStorage.removeItem(KEY);
    return [];
  }
}

export async function addLivePost(post: Omit<LivePost, 'id' | 'createdAt'>): Promise<LivePost> {
  const all = await loadLivePosts();
  const createdAt = new Date().toISOString();
  const saved = { ...post, id: `${createdAt}-${all.length}`, createdAt };
  await AsyncStorage.setItem(KEY, JSON.stringify([saved, ...all].slice(0, KEEP)));
  for (const listener of listeners) listener();
  return saved;
}

/**
 * Kendi paylaşımını siler (revizyon task 19: silinince Akış'tan da Topluluk'tan da kalkar; ikisi de bu listeyi okur).
 * Örnek akıştaki başkalarının paylaşımları silinemez.
 */
export async function deleteLivePost(id: string): Promise<void> {
  const all = await loadLivePosts();
  await AsyncStorage.setItem(KEY, JSON.stringify(all.filter((post) => post.id !== id)));
  for (const listener of listeners) listener();
}

export type LivePostPage = { posts: LivePost[]; hasMore: boolean };

/**
 * Seçilen İstanbul günündeki paylaşımlar, en yeniden eskiye, ilk `limit` tanesi (revizyon task 18).
 * Gerçek tabloda bu, gün sınırlı ve `range` ile sayfalı bir sorgu olacak; prototip aynı şekli telefondaki listeden verir.
 */
export async function loadLivePostsOnDay(day: string, limit: number): Promise<LivePostPage> {
  const all = (await loadFeedPosts()).filter((post) => istanbulDateOf(post.createdAt) === day);
  return { posts: all.slice(0, limit), hasMore: all.length > limit };
}

/** Paylaşım olan İstanbul günleri (gün seçicideki noktalar için). */
export async function loadLivePostDays(): Promise<Set<string>> {
  return new Set((await loadFeedPosts()).map((post) => istanbulDateOf(post.createdAt)));
}

/** Anlık Akış'ta görünenler: kendi paylaşımların ve (yerel tasarım çalışmasında) örnek akış, en yeniden eskiye. */
async function loadFeedPosts(): Promise<LivePost[]> {
  const own = await loadLivePosts();
  if (!MOCK_LIVE_POSTS) return own;
  return [...own, ...mockLivePosts(Date.now())].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
