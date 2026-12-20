import type { RecordKind } from './record-types';

// 39 · GNL-1.4-T1 · Kayıt türüne göre ipucu cümleleri (tek metin dosyası).
// Kayıt formunda tür seçilince metin alanında soluk ipucu (placeholder) olarak görünür; yazmaya başlayınca kaybolur,
// kayda girmez. Gösterimi 33 · GNL-1.4-T2 yapar.
// Cümleler PO onaylı: üç tarz arasından "C · yarım cümle" seçildi (Şükran Akkaya, 7 Aralık). Metin değişecekse
// yalnız bu dosya değişir; yeni değer PO onayından geçer.
export const KIND_HINTS: Record<RecordKind, string> = {
  interaction: 'Bugün … ile konuştum ve…',
  experience: 'Bugün ilk kez…',
  work_done: 'Bugün üzerinde çalıştığım iş…',
};

/** Türün ipucu cümlesi. Haritada olmayan (yeni eklenmiş) bir türde boş metin döner: ipucu yoksa alan boş görünür. */
export function kindHint(kind: string): string {
  return KIND_HINTS[kind as RecordKind] ?? '';
}
