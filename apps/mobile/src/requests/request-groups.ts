// Talepler sekmeleri (yerel tasarım çalışması): durumlar kişinin bakışıyla üç gruba toplanır.
// Açık: kimse üstlenmedi. Süreçte: üstlenildi ya da yanıtlandı. Çözüldü: kapandı.
import type { RequestListItem } from './my-requests';

export type RequestGroup = 'all' | 'open' | 'progress' | 'done';

export const REQUEST_GROUPS: { value: RequestGroup; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'open', label: 'Açık' },
  { value: 'progress', label: 'Süreçte' },
  { value: 'done', label: 'Çözüldü' },
];

export function groupOf(status: string): Exclude<RequestGroup, 'all'> | null {
  if (status === 'open') return 'open';
  if (status === 'closed') return 'done';
  if (status === 'cancelled') return null;
  return 'progress';
}

export function inGroup(request: RequestListItem, group: RequestGroup): boolean {
  return group === 'all' || groupOf(request.status) === group;
}

export function groupCounts(requests: readonly RequestListItem[]): Record<RequestGroup, number> {
  const counts: Record<RequestGroup, number> = { all: 0, open: 0, progress: 0, done: 0 };
  for (const request of requests) {
    const group = groupOf(request.status);
    if (!group) continue;
    counts.all += 1;
    counts[group] += 1;
  }
  return counts;
}

/** Listede gün başlığı: "Bugün", "Bu hafta", "Daha önce" (cihaz saatine göre). */
export function dayBucketOf(iso: string, now: number): string {
  const time = new Date(iso).getTime();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  if (time >= startOfToday.getTime()) return 'Bugün';
  if (time >= startOfToday.getTime() - 86400000) return 'Dün';
  if (time >= startOfToday.getTime() - 6 * 86400000) return 'Bu hafta';
  return 'Daha önce';
}
