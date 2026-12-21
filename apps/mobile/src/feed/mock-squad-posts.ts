// Örnek squad gönderileri (yerel tasarım çalışması): 4 squad'ın da gönderisi varmış gibi görünsün diye.
// Adlar uydurmadır, gerçek kişi değildir. Veritabanına yazılmaz; dev'e gitmeden kapatılır (MOCK_SQUAD_POSTS).
import { supabase } from '../lib/supabase';
import { istanbulDateOf } from '../lib/istanbul-time';
import { EMPTY_REACTIONS } from '../reactions/reaction-state';
import type { RecordAuthor } from '../records/record-author-query';
import type { RecordDetail } from '../records/record-types';
import type { FeedEntry } from './feed-query';
import { NO_IMAGES } from './feed-images';

export const MOCK_SQUAD_POSTS = true;
export const MOCK_ID_PREFIX = 'mock-squad-';

type Seed = {
  squad: string;
  name: string;
  surname: string;
  kind: FeedEntry['kind'];
  body: string;
  minutesAgo: number;
  images?: string[];
  tags?: string[];
  /** Kazanım (task 13 prototipi). */
  gain?: string;
};

const pic = (id: number) => `https://picsum.photos/id/${id}/600/800`;

const SEEDS: Seed[] = [
  { squad: 'Marketplace', name: 'Arda', surname: 'Kılıç', kind: 'work_done', body: 'İlan listeleme ekranında sonsuz kaydırma bitti. Filtreler artık sayfa değişince kaybolmuyor.', minutesAgo: 14, tags: ['frontend'] },
  { squad: '360 Değerlendirme', name: 'Zeynep', surname: 'Ateş', kind: 'learning', body: 'Puanlama formunda erişilebilirlik testini ilk kez ekran okuyucuyla yaptım. Etiketsiz kalan üç alan çıktı.', minutesAgo: 38, images: [pic(180), pic(20)], gain: 'Erişilebilirliği tasarım bitince değil, form yazılırken test etmek gerekiyor.' },
  { squad: 'Program İzleme', name: 'Onur', surname: 'Demirtaş', kind: 'interaction', body: 'Mentorumuzla sprint panosunu birlikte toparladık; gecikmeleri renkle göstermeye karar verdik.', minutesAgo: 72 },
  { squad: 'Divizyon Günlüğü', name: 'Elif', surname: 'Sezer', kind: 'experience', body: 'Bugün ilk kez kullanıcı testini ben yönettim. Katılımcı takvimi çok sevdi, akışta kayboldu.', minutesAgo: 115, gain: 'Kullanıcıya yön vermeden gözlemlemeyi öğrendim.', images: [pic(1011), pic(1025), pic(1043)] },
  { squad: 'Marketplace', name: 'Selin', surname: 'Aydın', kind: 'memory', body: 'Ekipçe ilk demo sonrası kahve. Herkes yorgun ama çok mutlu.', minutesAgo: 190, images: [pic(1060)] },
  { squad: '360 Değerlendirme', name: 'Kerem', surname: 'Uslu', kind: 'work_done', body: 'Değerlendirme dönemini kapatan RPC hazır, testleri yeşil.', minutesAgo: 260, tags: ['supabase'] },
  { squad: 'Program İzleme', name: 'Nisa', surname: 'Ergin', kind: 'learning', body: 'Luma kayıtlarını içeri alırken saat dilimi farkını öğrendim: her şeyi İstanbul saatine çeviriyoruz.', minutesAgo: 330, gain: 'Tarihleri saklarken saat dilimini baştan sabitlemek.' },
  { squad: 'Divizyon Günlüğü', name: 'Baran', surname: 'Koç', kind: 'interaction', body: 'Tasarım ekibiyle yorum balonlarını konuştuk; kendi yorumun renkli olacak.', minutesAgo: 410 },
];

/** Akışın en üstüne karışacak örnek gönderiler; zamanları şimdiye göre geriye doğru. */
export function mockSquadPosts(viewerId: string, now: number): FeedEntry[] {
  return SEEDS.map((seed, index) => ({
    id: `${MOCK_ID_PREFIX}${index + 1}`,
    createdAt: new Date(now - seed.minutesAgo * 60000).toISOString(),
    kind: seed.kind,
    body: seed.body,
    authorName: `${seed.name} ${seed.surname}`,
    authorAvatarUri: null,
    authorInitials: { name: seed.name, surname: seed.surname },
    squadName: seed.squad,
    isMine: false,
    viewerId,
    reactions: EMPTY_REACTIONS,
    images: seed.images ? { count: seed.images.length, previewUris: seed.images, coverUri: seed.images[0] } : NO_IMAGES,
    tags: seed.tags ?? [],
  }));
}

/** Örnek gönderinin kayıt detayı (yerel tasarım): Akış'tan dokununca gerçek kayıt gibi açılsın. */
export async function mockSquadRecord(id: string): Promise<{ record: RecordDetail; author: RecordAuthor } | null> {
  const index = Number(id.slice(MOCK_ID_PREFIX.length)) - 1;
  const seed = SEEDS[index];
  if (!seed) return null;
  const { data } = await supabase.auth.getSession();
  const createdAt = new Date(Date.now() - seed.minutesAgo * 60000).toISOString();
  return {
    record: {
      id,
      recordDate: istanbulDateOf(createdAt),
      createdAt,
      programDay: 13,
      programDayId: null,
      sprintId: null,
      isOffProgram: false,
      kind: seed.kind,
      body: seed.body,
      editedAt: null,
      removalReason: null,
      tags: seed.tags ?? [],
      ownerId: `${MOCK_ID_PREFIX}owner-${index + 1}`,
      images: (seed.images ?? []).map((uri, n) => ({ id: `${id}-image-${n + 1}`, source: { uri }, storagePath: '' })),
      imagesComplete: true,
      sprintName: 'Sprint 5',
      viewerId: data.session?.user.id ?? '',
      reactions: EMPTY_REACTIONS,
      gain: seed.gain ?? null,
    },
    author: {
      name: `${seed.name} ${seed.surname}`,
      initials: { name: seed.name, surname: seed.surname },
      avatarUri: null,
      squadName: seed.squad,
    },
  };
}
