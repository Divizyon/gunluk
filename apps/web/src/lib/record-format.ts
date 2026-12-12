import type { RecordKind } from "@/lib/records-filters";
import type { PanelEntryRow } from "@/lib/records-query";

// Kayıt listesinde ekrana yazılan değerler. Tür etiketleri GNL-1.3'teki adlar; mobildeki
// record-labels.ts ve kayıt formu da aynı adları kullanıyor.

const KIND_LABELS: Record<RecordKind, string> = {
  work_done: "Yapılan iş",
  experience: "Deneyim",
  interaction: "Etkileşim",
  memory: "Anı",
  learning: "Öğrenme",
};

export function kindLabel(kind: string): string {
  if (kind in KIND_LABELS) {
    return KIND_LABELS[kind as RecordKind];
  }
  // Veritabanına yeni tür eklenip burası güncellenmezse satır boş kalmasın; değer olduğu gibi görünür.
  console.error("Panel: bilinmeyen kayıt türü", kind);
  return kind;
}

const dateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

/** "2026-12-05T15:00:00+00:00" → "5 Ara 2026 18:00" (İstanbul saati). */
export function formatRecordDate(timestamp: string): string {
  return dateFormat.format(new Date(timestamp));
}

export function participantName(row: Pick<PanelEntryRow, "user_name" | "user_surname">): string {
  return `${row.user_name} ${row.user_surname}`.trim();
}

/** Görünüm metnin ilk 140 karakterini verir; kısaltıldıysa sonuna "…" eklenir (AC3). */
export function bodyPreview(row: Pick<PanelEntryRow, "body_excerpt" | "body_truncated">): string {
  return row.body_truncated ? `${row.body_excerpt.trimEnd()}…` : row.body_excerpt;
}
