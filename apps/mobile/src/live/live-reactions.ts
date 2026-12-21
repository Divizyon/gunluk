import AsyncStorage from '@react-native-async-storage/async-storage';

import { EMPTY_REACTIONS, nextReaction, withMyReaction, type ReactionState } from '../reactions/reaction-state';
import { mockLiveReactions } from './mock-live-posts';

/**
 * Anlık Akış paylaşımlarına tepki (Tasarım sistemi v1 §7: "Anlık Akış kartında yalnız tepki kalır", yorum yok).
 * Prototip: paylaşım tablosu olmadığı için tepkiler yalnız bu telefonda tutulur. Tablo gelince
 * divizyon-veri'deki tepki tablosuna yazılacak; durum hesabı kayıt tepkileriyle aynı yardımcılardan.
 */
export const LIVE_REACTIONS = ['👍', '❤️', '🎉', '👏'] as const;

const KEY = 'live.reactions.v1';

type Stored = Record<string, ReactionState>;

async function loadAll(): Promise<Stored> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Stored) : {};
  } catch (error) {
    console.warn('[live-reactions] okunamadı, sıfırlanıyor', error);
    await AsyncStorage.removeItem(KEY);
    return {};
  }
}

export async function loadLiveReactions(postId: string): Promise<ReactionState> {
  const all = await loadAll();
  return all[postId] ?? mockLiveReactions(postId) ?? EMPTY_REACTIONS;
}

/** Dokunulan emojiyi uygular (aynı emoji geri alır, başka emoji değiştirir) ve yeni durumu saklar. */
export async function toggleLiveReaction(postId: string, emoji: string): Promise<ReactionState> {
  const all = await loadAll();
  const current = all[postId] ?? mockLiveReactions(postId) ?? EMPTY_REACTIONS;
  const next = withMyReaction(current, nextReaction(current.mine, emoji));
  await AsyncStorage.setItem(KEY, JSON.stringify({ ...all, [postId]: next }));
  return next;
}
