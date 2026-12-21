import AsyncStorage from '@react-native-async-storage/async-storage';

import type { RecordKind } from '../record-types';
import type { ImageFilter } from './image-filters';
import type { RichText } from './rich-text';

// Yeni kayıt taslağı (revizyon task 07, yerel prototip). Kararlaştırılana dek yalnız bu telefonda tutulur (AsyncStorage):
// başka cihazda görünmez, görseller yüklenmez; görsel dosyaları önbellekte silinirse taslakta görünmez.
// Kişi başına tek taslak: yeni taslak eskisinin üstüne yazılır.

export type DraftBlock =
  | { type: 'text'; value: RichText }
  | { type: 'image'; uri: string; width: number; height: number; filter?: ImageFilter };

export type Draft = {
  kind: RecordKind | null;
  title: string;
  blocks: DraftBlock[];
  /** Kazanım (task 13); eski taslaklarda yok. */
  gain?: string;
  /** Taslağın bırakıldığı an (ISO). */
  savedAt: string;
};

const KEY = 'editor.draft.v1';
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

/** Taslak değişince (kaydedildi, silindi) haber verir; Bugün kartı kendini tazeler. */
export function onDraftChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function loadDraft(): Promise<Draft | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Draft;
  } catch (error) {
    console.error('Taslak okunamadı', error);
    await AsyncStorage.removeItem(KEY);
    return null;
  }
}

export async function saveDraft(draft: Draft): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(draft));
  notify();
}

export async function clearDraft(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
  notify();
}

/** Taslakta yazı ya da görsel var mı? Boş editörden çıkınca taslak bırakılmaz. */
export function draftHasContent(draft: Pick<Draft, 'title' | 'blocks' | 'gain'>): boolean {
  return (
    draft.title.trim() !== '' ||
    (draft.gain ?? '').trim() !== '' ||
    draft.blocks.some((block) => (block.type === 'text' ? block.value.text.trim() !== '' : true))
  );
}

/** Kartta gösterilecek ilk satır: başlık, yoksa ilk yazının ilk satırı. */
export function draftFirstLine(draft: Draft): string | null {
  if (draft.title.trim()) return draft.title.trim();
  for (const block of draft.blocks) {
    if (block.type === 'text') {
      const line = block.value.text.trim().split('\n')[0]?.trim();
      if (line) return line;
    }
  }
  return null;
}
