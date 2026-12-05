import type { RecordKind, RecordVisibility } from './record-types';

// Etiket metinleri: tür divizyon-veri gunluk.entry_kind yorumlarından (Günün işi, Deneyim, Kazanım),
// görünürlük 06 · GNL-1.8-T1 AC1'den (PO revizyonu, 5 Aralık).
// Etiketin görsel bileşenini 24 · GNL-1.3-T3 (tür) ve 27 · GNL-1.8-T3 (görünürlük) yapacak;
// bu harita o task'lara kadar kartın düz metin göstermesi içindir.
export const KIND_LABELS: Record<RecordKind, string> = {
  work_done: 'Günün işi',
  experience: 'Deneyim',
  learning: 'Kazanım',
};

export const VISIBILITY_LABELS: Record<RecordVisibility, string> = {
  people: 'Kişi bazında',
  squad: 'Squad bazında',
  program: 'Program',
};

/** Görünürlüğün kimleri kapsadığı (GNL-1.8 AC1); detay ekranında etiketin yanında gösterilir. */
export const VISIBILITY_DESCRIPTIONS: Record<RecordVisibility, string> = {
  people: 'Seçtiğin kişiler görür',
  squad: "Seçtiğin squad'lardaki herkes görür",
  program: 'Programa erişimi olan herkes görür',
};

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** "2026-12-05" → "5 Ara 2026". Cihazın Intl desteğine bağlı kalmamak için elle biçimlenir. */
export function formatRecordDate(recordDate: string): string {
  const [year, month, day] = recordDate.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** 12 → "12. gün". Program dışı gün (null) için etiket 23 · GNL-1.2-T4'te eklenecek. */
export function formatProgramDay(programDay: number | null): string | null {
  return programDay === null ? null : `${programDay}. gün`;
}
