import { StyleSheet, Text, View } from 'react-native';

import { formatShortDate } from '../feed/entry-time';
import type { FeedEntry } from '../feed/feed-query';
import { RENK } from '../giris/tema';
import { istanbulDateOf } from '../lib/istanbul-time';
import EntryKindBadge from '../records/EntryKindBadge';
import { CARD_SHADOW } from '../ui/card-shadow';

/** Profildeki "Kayıtlarım" kartı (tasarım: "Profil"): tür etiketi, en çok 2 satır metin, tarih. */
export default function MyEntryCard({ entry }: { entry: FeedEntry }) {
  return (
    <View style={styles.card}>
      <EntryKindBadge kind={entry.kind} />
      <Text style={styles.body} numberOfLines={2}>
        {entry.body}
      </Text>
      <Text style={styles.date}>{formatShortDate(istanbulDateOf(entry.createdAt))}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: RENK.yuzey,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
    ...CARD_SHADOW,
  },
  body: { fontSize: 15, lineHeight: 22, color: RENK.metin },
  date: { fontSize: 12, lineHeight: 16, color: RENK.ikincil },
});
