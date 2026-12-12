// Mesajı gönderenin rolünün ekranda görünen adı (GNL-2.10-T3, AC2).
// sender_role değerini veritabanı tetikleyicisi yazar (divizyon-veri, request_messages_before_insert):
// talep sahibi "owner"; diğerleri Günlük rolüne göre "admin", "program_ekibi", "mentor", rolü yoksa "member".

const SENDER_ROLE_LABELS: ReadonlyMap<string, string> = new Map([
  ['owner', 'Talep sahibi'],
  ['program_ekibi', 'Program ekibi'],
  ['mentor', 'Mentor'],
  ['admin', 'Yönetici'],
  ['member', 'Üye'],
]);

/** Bilinmeyen rol değeri gelirse yerine gösterilen işaret. */
export const UNKNOWN_ROLE = '—';

export function senderRoleLabel(role: string): string {
  return SENDER_ROLE_LABELS.get(role) ?? UNKNOWN_ROLE;
}
