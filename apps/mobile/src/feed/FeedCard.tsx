import { StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import EntryKindBadge from '../records/EntryKindBadge';
import Avatar from '../ui/Avatar';
import { CARD_SHADOW } from '../ui/card-shadow';
import { initialsOf } from '../lib/person-name';
import { formatEntryWhen } from './entry-time';
import type { FeedEntry } from './feed-query';

type FeedCardProps = {
  entry: FeedEntry;
  /** İstanbul'daki bugün (YYYY-MM-DD); "Bugün" / "Dün" etiketi için. */
  today: string;
};

/**
 * Akıştaki kayıt kartı (tasarım: "Akış"): avatar, ad, "Squad · gün · saat", tür etiketi ve kayıt metni (en çok 4 satır).
 * Beğeni, yorum, etiket ve görsel alanları ilgili task'lar onaylanınca eklenecek.
 */
export default function FeedCard({ entry, today }: FeedCardProps) {
  const meta = [entry.squadName, formatEntryWhen(entry.createdAt, today)].filter(Boolean).join(' · ');
  return (
    <View style={styles.card}>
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
    </View>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: RENK.metin },
  meta: { fontSize: 13, lineHeight: 16, color: RENK.ikincil },
  body: { fontSize: 15, lineHeight: 22, color: RENK.metin },
});
