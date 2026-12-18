// 04 · GNL-10.2-T2 · İstatistiklerim: "Son 4 hafta" grafiğinin etiketleri ve "geçen haftaya göre" cümlesi.
// Çalışma anında hiçbir modül içe aktarmaz: birim testi (weekly.test.ts) Node ile cihazsız çalışsın diye.
//
// Veri gunluk.my_weekly_stats'tan (GNL-10.2-T1): son 4 program haftası, eskiden yeniye. Program dışı (ara) haftalar
// listede yok; "geçen hafta" listedeki bir önceki program haftasıdır.

export type Week = { weekStart: string; weekEnd: string; entryCount: number };

export type WeeklyComparison =
  /** Programın ilk haftası (ya da hiç hafta yok): karşılaştırma yerine bilgi mesajı (GNL-10.2 AC4). */
  | { kind: 'first' }
  | { kind: 'diff'; diff: number };

const SHORT_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** "2026-12-07", "2026-12-13" → "7–13 Ara"; ay değişiyorsa "30 Kas–6 Ara" (tasarımdaki çubuk altı etiketi). */
export function shortWeekLabel(from: string, to: string): string {
  const [, fm, fd] = from.split('-').map(Number);
  const [, tm, td] = to.split('-').map(Number);
  if (fm !== tm) return `${fd} ${SHORT_MONTHS[fm - 1]}–${td} ${SHORT_MONTHS[tm - 1]}`;
  return `${fd}–${td} ${SHORT_MONTHS[tm - 1]}`;
}

/** Son hafta ile bir önceki hafta arasındaki kayıt farkı; tek hafta varsa 'first'. */
export function compareLastWeeks(weeks: readonly Week[]): WeeklyComparison {
  if (weeks.length < 2) return { kind: 'first' };
  return { kind: 'diff', diff: weeks[weeks.length - 1].entryCount - weeks[weeks.length - 2].entryCount };
}

/** +3 → "+3 kayıt", -2 → "−2 kayıt", 0 → "aynı". Cümlenin değişen kısmı: "Geçen haftaya göre …". */
export function diffText(diff: number): string {
  if (diff === 0) return 'aynı';
  return `${diff > 0 ? '+' : '−'}${Math.abs(diff)} kayıt`;
}
