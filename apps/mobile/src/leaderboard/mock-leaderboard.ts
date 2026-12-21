// Lider tablosu için ÖRNEK veriler (yerel tasarım çalışması). Adlar uydurmadır, gerçek kişi değildir.
// Gerçek sıralama için veritabanında bir görünüm/sorgu ve PO kararı gerekir; o gelene kadar yalnız bu liste kullanılır.

export type LeaderboardMetric = 'entries' | 'streak';

export type LeaderboardPerson = {
  id: string;
  name: string;
  initials: string;
  squadName: string;
  entries: number;
  streak: number;
  own: boolean;
};

export const MOCK_LEADERBOARD = true;

const PEOPLE: Omit<LeaderboardPerson, 'own'>[] = [
  { id: 'lb-1', name: 'Deniz Aras', initials: 'DA', squadName: 'Marketplace', entries: 24, streak: 12 },
  { id: 'lb-2', name: 'Ece Yalın', initials: 'EY', squadName: '360 Değerlendirme', entries: 21, streak: 9 },
  { id: 'lb-3', name: 'Mert Kaya', initials: 'MK', squadName: 'Program İzleme', entries: 19, streak: 14 },
  { id: 'lb-4', name: 'Selin Ova', initials: 'SO', squadName: 'Divizyon Günlüğü', entries: 16, streak: 5 },
  { id: 'lb-5', name: 'Arda Tunç', initials: 'AT', squadName: 'Marketplace', entries: 13, streak: 7 },
  { id: 'lb-6', name: 'Zeynep Er', initials: 'ZE', squadName: 'Program İzleme', entries: 9, streak: 3 },
  { id: 'lb-7', name: 'Can Ilgaz', initials: 'Cİ', squadName: '360 Değerlendirme', entries: 7, streak: 2 },
  { id: 'lb-8', name: 'Melis Tan', initials: 'MT', squadName: 'Divizyon Günlüğü', entries: 5, streak: 1 },
];

export type RankedPerson = LeaderboardPerson & { rank: number; value: number };

/** Örnek kişiler + oturumdaki kişi (gerçek sayılarıyla), seçilen ölçüte göre sıralı. Eşitlikte ada göre. */
export function rankedLeaderboard(
  viewer: { name: string; initials: string; squadName: string; entries: number; streak: number },
  metric: LeaderboardMetric,
): RankedPerson[] {
  const all: LeaderboardPerson[] = [
    ...PEOPLE.map((person) => ({ ...person, own: false })),
    { id: 'lb-me', ...viewer, own: true },
  ];
  const value = (person: LeaderboardPerson) => (metric === 'entries' ? person.entries : person.streak);
  return all
    .sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name, 'tr'))
    .map((person, index) => ({ ...person, rank: index + 1, value: value(person) }));
}

export function metricUnit(metric: LeaderboardMetric): string {
  return metric === 'entries' ? 'kayıt' : 'gün';
}
