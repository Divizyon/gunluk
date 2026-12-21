import AsyncStorage from '@react-native-async-storage/async-storage';

import { istanbulDateOf } from '../lib/istanbul-time';
import type { RecordKind } from '../records/record-types';

// Günün kazanımları (revizyon task 10, yerel prototip). Kazanımın veritabanında alanı yok (task 13); prototipte
// yeni kayıt ekranından "kaydedilen" kazanımlar yalnız bu telefonda tutulur. Alan eklenince kayıtlardan okunur.

export type SavedGain = {
  id: string;
  text: string;
  kind: RecordKind | null;
  /**
   * Kazanımın yazıldığı kayıt (task 22: kazanımdan kayda gidilir). Prototipte yeni kayıt veritabanına yazılmadığı için
   * çoğu zaman yok; kazanım kayıtla birlikte saklanınca hep dolu olacak.
   */
  recordId?: string | null;
  /** Kaydedildiği an (ISO). */
  createdAt: string;
};

const KEY = 'today.gains.v1';
/** Telefonda en çok bu kadar kazanım tutulur; en eskileri düşer. */
const KEEP = 200;
const listeners = new Set<() => void>();

export function onGainsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Telefondaki bütün kazanımlar, en yenisi önde (task 22: Profil › Kazanımlar). */
export async function loadAllGains(): Promise<SavedGain[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SavedGain[];
  } catch (error) {
    console.error('Kazanımlar okunamadı', error);
    await AsyncStorage.removeItem(KEY);
    return [];
  }
}

export async function addGain(gain: Omit<SavedGain, 'id' | 'createdAt'>): Promise<void> {
  const all = await loadAllGains();
  const createdAt = new Date().toISOString();
  const next = [{ ...gain, id: `${createdAt}-${all.length}`, createdAt }, ...all].slice(0, KEEP);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  for (const listener of listeners) listener();
}

/** İstanbul gününe göre bugünün kazanımları, en yenisi önde. */
export async function loadTodayGains(): Promise<SavedGain[]> {
  const today = istanbulDateOf(new Date().toISOString());
  return (await loadAllGains()).filter((gain) => istanbulDateOf(gain.createdAt) === today);
}
