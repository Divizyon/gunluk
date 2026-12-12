// Talep eki sınırları (GNL-2.2-T3). Sayılar koda yazılmaz: gunluk.settings'ten okunur
// (request_max_attachments, request_attachment_max_bytes, request_attachment_mime_types; GNL-2.2-T1).
// Asıl koruma veritabanında: sayıyı ve boyutu `request_attachments_check` tetikleyicisi, boyut ve biçimi
// bucket uygular. Buradaki kontrol kullanıcıya erken ve anlaşılır uyarı vermek içindir.
// React Native'e bağımlı değil; tek başına denenebilir.

import { formatFileSize } from './attachment-format';

export type AttachmentLimits = {
  maxAttachments: number;
  maxBytes: number;
  mimeTypes: string[];
};

export type SettingRow = {
  key: string;
  int_value: number | null;
  text_value: string | null;
};

export const ATTACHMENT_LIMIT_KEYS = [
  'request_max_attachments',
  'request_attachment_max_bytes',
  'request_attachment_mime_types',
] as const;

export type LimitCheck = { ok: true } | { ok: false; message: string };

const MIME_LABELS: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WEBP',
  'application/pdf': 'PDF',
};

/** Ayar satırlarından sınırları kurar; satırlardan biri eksik ya da geçersizse null döner (varsayılan yok). */
export function parseAttachmentLimits(rows: readonly SettingRow[]): AttachmentLimits | null {
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const maxAttachments = byKey.get('request_max_attachments')?.int_value;
  const maxBytes = byKey.get('request_attachment_max_bytes')?.int_value;
  const mimeTypes = (byKey.get('request_attachment_mime_types')?.text_value ?? '')
    .split(',')
    .map((type) => type.trim().toLowerCase())
    .filter((type) => type.length > 0);

  if (typeof maxAttachments !== 'number' || !Number.isInteger(maxAttachments) || maxAttachments < 1) {
    return null;
  }
  if (typeof maxBytes !== 'number' || !Number.isInteger(maxBytes) || maxBytes < 1) return null;
  if (mimeTypes.length === 0) return null;
  return { maxAttachments, maxBytes, mimeTypes };
}

/** Talepte `count` ek varken bir ek daha eklenebilir mi? */
export function checkAttachmentCount(count: number, limits: AttachmentLimits): LimitCheck {
  if (count < limits.maxAttachments) return { ok: true };
  return { ok: false, message: `En fazla ${limits.maxAttachments} ek ekleyebilirsin.` };
}

/** Dosyanın biçimi ve boyutu sınırlara uyuyor mu? Biçim önce denetlenir. */
export function checkAttachmentFile(
  file: { mimeType: string | null; sizeBytes: number | null },
  limits: AttachmentLimits,
): LimitCheck {
  const mimeType = file.mimeType?.trim().toLowerCase() ?? '';
  if (!limits.mimeTypes.includes(mimeType)) {
    return {
      ok: false,
      message: `Bu dosya biçimi desteklenmiyor. Yalnızca ${formatMimeTypes(limits.mimeTypes)} eklenebilir.`,
    };
  }
  // Boyut okunamadıysa dosya eklenmez: sınırı aşıp aşmadığı bilinemez.
  if (file.sizeBytes === null || !Number.isFinite(file.sizeBytes) || file.sizeBytes < 0) {
    return { ok: false, message: 'Dosyanın boyutu okunamadı. Tekrar seç.' };
  }
  if (file.sizeBytes > limits.maxBytes) {
    return { ok: false, message: `Dosya en fazla ${formatFileSize(limits.maxBytes)} olabilir.` };
  }
  return { ok: true };
}

/** ["image/jpeg", "application/pdf"] -> "JPG ve PDF" */
export function formatMimeTypes(mimeTypes: readonly string[]): string {
  const labels = mimeTypes.map((type) => MIME_LABELS[type] ?? type);
  if (labels.length <= 1) return labels.join('');
  return `${labels.slice(0, -1).join(', ')} ve ${labels[labels.length - 1]}`;
}
