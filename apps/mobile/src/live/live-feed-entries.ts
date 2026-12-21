import type { FeedEntry } from '../feed/feed-query';
import { NO_IMAGES } from '../feed/feed-images';
import type { ProfileInfo } from '../profile/profile-query';
import { EMPTY_REACTIONS } from '../reactions/reaction-state';
import type { LivePost } from './live-store';

// Anlık Akış paylaşımlarını Topluluk listesine katmak için (revizyon task 19, yerel prototip).
// Paylaşım kopyalanmaz: Topluluk da Anlık Akış da aynı kaynaktan (live-store) okur, silinen iki yerden birden kalkar.
// Gerçek sürümde Topluluk, kayıtları ve paylaşımları birleştiren tek bir görünüm ya da fonksiyonla beslenecek;
// uygulamada iki listeyi birleştirmek sayfalamayı bozar. Bu dosya yalnız tasarımı göstermek için.

export const LIVE_ID_PREFIX = 'live-';

export function liveFeedEntries(posts: LivePost[], me: ProfileInfo | null): FeedEntry[] {
  return posts.map((post) => ({
    id: `${LIVE_ID_PREFIX}${post.id}`,
    createdAt: post.createdAt,
    // Tür seçilmez; kartta tür etiketi yerine "Anlık Akış'tan" görünür.
    kind: 'memory',
    body: post.text,
    authorName: me?.fullName ?? null,
    authorAvatarUri: me?.avatarUri ?? null,
    authorInitials: { name: me?.name ?? '', surname: me?.surname ?? '' },
    squadName: me?.squadName ?? null,
    isMine: true,
    viewerId: me?.userId ?? '',
    reactions: EMPTY_REACTIONS,
    images: NO_IMAGES,
    tags: [],
    live: { uri: post.uri, width: post.width, height: post.height },
  }));
}
