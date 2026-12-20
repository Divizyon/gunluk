// 12 · GNL-1.3-T2 (revize, 20 Aralık): yeni kayıt "Ne kaydetmek istiyorsun?" adımıyla açılır; seçilen türün tek sorusu
// editörün üstünde görünür. Beş türün eski ipucu cümleleri kalktı (record-hints.ts silindi).
// Sorular PO revizesinden. Seçeneklerin kısa açıklamaları taslaktır, PO onayı bekliyor: metin değişecekse yalnız bu dosya değişir.
import type { RecordKind } from './record-kind';

export const KIND_STEP_TITLE = 'Ne kaydetmek istiyorsun?';

/** Editörün üstünde, metin alanının sorusu olarak görünen tür sorusu. */
export const KIND_QUESTIONS: Record<RecordKind, string> = {
  interaction: 'Bugün kiminle ne paylaştın?',
  experience: 'Bugün ne denedin, ne öğrendin?',
  work_done: 'Bugün neyi ilerlettin?',
};

/** Tür adımındaki seçeneğin altında yazan kısa açıklama (taslak, PO onayı bekliyor). */
export const KIND_DESCRIPTIONS: Record<RecordKind, string> = {
  interaction: 'Biriyle konuştuğun, birlikte çalıştığın ya da aklında kalan bir an.',
  experience: 'İlk kez denediğin ya da yeni öğrendiğin bir şey.',
  work_done: 'Üzerinde çalıştığın, ilerlettiğin bir iş.',
};
