// Örnek Anlık Akış paylaşımları (yerel tasarım çalışması): akış boş görünmesin, ızgara ve tepkiler görülebilsin diye.
// Adlar uydurmadır, gerçek kişi değildir. Telefona ya da veritabanına yazılmaz; dev'e gitmeden kapatılır (MOCK_LIVE_POSTS).
import type { ReactionState } from '../reactions/reaction-state';
import type { LivePost } from './live-store';

export const MOCK_LIVE_POSTS = true;
export const MOCK_LIVE_PREFIX = 'mock-live-';

type Seed = {
  name: string;
  surname: string;
  squad: string;
  text: string;
  photo: number;
  /** Fotoğraf yüksekliği (genişlik 600); ızgarada farklı boylar görünsün diye değişir. */
  h: number;
  minutesAgo: number;
  reactions?: ReactionState;
};

const SEEDS: Seed[] = [
  { name: 'Elif', surname: 'Sezer', squad: 'Divizyon Günlüğü', text: 'Sprint Odası’nda demo provası, kahveler hazır.', photo: 1060, h: 800, minutesAgo: 6, reactions: { counts: [{ emoji: '❤️', count: 4 }, { emoji: '🎉', count: 2 }], mine: null } },
  { name: 'Arda', surname: 'Kılıç', squad: 'Marketplace', text: 'İlk ekran akışını tahtaya çizdik.', photo: 180, h: 600, minutesAgo: 25, reactions: { counts: [{ emoji: '👏', count: 3 }], mine: null } },
  { name: 'Selin', surname: 'Aydın', squad: 'Program İzleme', text: 'Mentor oturumundan notlar, kafamda çok şey netleşti.', photo: 24, h: 900, minutesAgo: 48 },
  { name: 'Kerem', surname: 'Uslu', squad: '360 Değerlendirme', text: 'Kısa bir mola, sonra kod incelemesine devam.', photo: 1076, h: 750, minutesAgo: 75, reactions: { counts: [{ emoji: '👍', count: 1 }], mine: null } },
  { name: 'Nisa', surname: 'Ergin', squad: 'Marketplace', text: 'İlk PR’ım onaylandı!', photo: 119, h: 640, minutesAgo: 110, reactions: { counts: [{ emoji: '🎉', count: 6 }, { emoji: '❤️', count: 2 }], mine: null } },
  { name: 'Baran', surname: 'Koç', squad: 'Divizyon Günlüğü', text: 'Kullanıcı görüşmesine hazırlık.', photo: 0, h: 960, minutesAgo: 600 },
  { name: 'Onur', surname: 'Demirtaş', squad: 'Program İzleme', text: 'Atölyeden kareler.', photo: 201, h: 520, minutesAgo: 1300, reactions: { counts: [{ emoji: '👏', count: 2 }], mine: null } },
  { name: 'Melis', surname: 'Tan', squad: '360 Değerlendirme', text: 'Ekiple akşam toplantısı.', photo: 42, h: 800, minutesAgo: 1500 },
  { name: 'Can', surname: 'Ilgaz', squad: 'Marketplace', text: 'Haftanın son demosu tamam.', photo: 366, h: 700, minutesAgo: 2900 },
];

const pic = (id: number, h: number) => `https://picsum.photos/id/${id}/600/${h}`;

/** Zamanlar şu andan geriye sayılır; uygulama her açıldığında "bugün" ve "dün" dolu görünür. */
export function mockLivePosts(now: number): LivePost[] {
  return SEEDS.map((seed, index) => ({
    id: `${MOCK_LIVE_PREFIX}${index}`,
    uri: pic(seed.photo, seed.h),
    width: 600,
    height: seed.h,
    text: seed.text,
    createdAt: new Date(now - seed.minutesAgo * 60_000).toISOString(),
    author: { name: seed.name, surname: seed.surname, squad: seed.squad },
  }));
}

/** Örnek paylaşımın başlangıç tepkileri (kişi dokununca telefonda saklanan durum bunun yerine geçer). */
export function mockLiveReactions(postId: string): ReactionState | null {
  if (!postId.startsWith(MOCK_LIVE_PREFIX)) return null;
  return SEEDS[Number(postId.slice(MOCK_LIVE_PREFIX.length))]?.reactions ?? null;
}
