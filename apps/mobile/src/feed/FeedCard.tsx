import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import EntryKindBadge from '../records/EntryKindBadge';
import Avatar from '../ui/Avatar';
import { CARD_SHADOW } from '../ui/card-shadow';
import { initialsOf } from '../lib/person-name';
import ReactionBar from '../reactions/ReactionBar';
import { formatEntryWhen } from './entry-time';
import type { FeedImages } from './feed-images';
import type { FeedEntry } from './feed-query';

type FeedCardProps = {
  entry: FeedEntry;
  /** İstanbul'daki bugün (YYYY-MM-DD); "Bugün" / "Dün" etiketi için. */
  today: string;
};

/** İlk görselin küçük hali; birden çok görsel varsa köşede sayısı. Görselsiz kartta hiç çizilmez (02 · GNL-5.1-T2). */
function Thumbnail({ images }: { images: FeedImages }) {
  return (
    <View
      testID="feed-thumbnail"
      style={styles.thumbnail}
      accessible
      accessibilityLabel={`${images.count} görsel`}
    >
      {images.thumbnailUri ? (
        <Image source={{ uri: images.thumbnailUri }} style={styles.thumbnailImage} resizeMode="cover" />
      ) : null}
      {images.count > 1 ? (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{images.count}</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Akıştaki kayıt kartı (tasarım: "Akış"): avatar, ad, "Squad · gün · saat", tür etiketi ve kayıt metni (en çok 4 satır).
 * Kendi kartına dokununca kayıt detayı açılır; detay ekranı yalnız kullanıcının kendi kaydı içindir (GNL-1.10-T3),
 * başkasının kartı dokunulmaz.
 * İlk görselin küçük hali ve görsel sayısı (02 · GNL-5.1-T2), altta tepki çubuğu (07 · GNL-5.3-T2). Yorum ve etiket alanları ilgili task'lar onaylanınca eklenecek.
 */
export default function FeedCard({ entry, today }: FeedCardProps) {
  const meta = [entry.squadName, formatEntryWhen(entry.createdAt, today)].filter(Boolean).join(' · ');
  const content = (
    <>
      <View style={styles.header}>
        <Avatar
          initials={initialsOf(entry.authorInitials.name, entry.authorInitials.surname)}
          size={40}
          own={entry.isMine}
        />
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={1}>
            {entry.authorName ?? 'Katılımcı'}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
        </View>
      </View>
      <EntryKindBadge kind={entry.kind} />
      <Text style={styles.body} numberOfLines={4}>
        {entry.body}
      </Text>
      {entry.images.count > 0 ? <Thumbnail images={entry.images} /> : null}
      <ReactionBar entryId={entry.id} viewerId={entry.viewerId} initial={entry.reactions} />
    </>
  );

  if (!entry.isMine) {
    return <View style={styles.card}>{content}</View>;
  }
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: '/my-records/[id]', params: { id: entry.id } })}
      accessibilityRole="button"
      accessibilityHint="Kaydın detayını açar"
    >
      {content}
    </Pressable>
  );
}

// Ölçüler tasarımdan: kart yarıçapı 8, iç boşluk 16, öğeler arası 12; ad 15/20, meta 13/16, metin 15/22.
const styles = StyleSheet.create({
  card: {
    backgroundColor: RENK.yuzey,
    borderRadius: 8,
    padding: 16,
    gap: 12,
    ...CARD_SHADOW,
  },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: RENK.metin },
  meta: { fontSize: 13, lineHeight: 16, color: RENK.ikincil },
  body: { fontSize: 15, lineHeight: 22, color: RENK.metin },
  // Küçük resim 72 × 72; resim gelmediyse zemin rengi kalır.
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: RENK.bgMuted,
    overflow: 'hidden',
  },
  thumbnailImage: { width: '100%', height: '100%' },
  countBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: RENK.metin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: RENK.yuzey },
});
