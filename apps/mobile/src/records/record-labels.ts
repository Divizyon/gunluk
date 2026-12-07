import type { RecordKind } from './record-types';

// Etiket metinleri GNL-1.3'teki beş tür adıyla aynı: kayıt formundaki tür seçimi de bu adları kullanıyor
// (EntryKindSelector.tsx, GNL-1.3-T2). Etiketin görsel bileşenini 24 · GNL-1.3-T3 yapacak; bu harita o task'a kadar
// kartın düz metin göstermesi içindir. Görünürlük etiketi yok: PO revizyonu (6 Aralık, GNL-1.8 AC3) kartta
// kapsam etiketi istemiyor.
export const KIND_LABELS: Record<RecordKind, string> = {
  work_done: 'Yapılan iş',
  experience: 'Deneyim',
  interaction: 'Etkileşim',
  memory: 'Anı',
  learning: 'Öğrenme',
};

/** Türün ekrandaki adı. Haritada olmayan (yeni eklenmiş) bir türde değerin kendisi döner, ekran boş kalmaz. */
export function kindLabel(kind: string): string {
  return KIND_LABELS[kind as RecordKind] ?? kind;
}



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
