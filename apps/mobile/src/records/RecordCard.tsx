import { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { istanbulTimeOf } from '../lib/istanbul-time';
import EntryKindBadge from './EntryKindBadge';
import type { JournalRecord } from './journal-query';
import OffProgramTag from './OffProgramTag';
import { OFF_PROGRAM_LABEL, formatEditedAt, formatRecordDate, kindLabel as labelForKind } from './record-labels';
import { FONT } from '../theme/fonts';

type Props = {
  record: JournalRecord;
  /** Karta dokununca detay açılır (21 · GNL-1.10-T3). */
  onPress?: (record: JournalRecord) => void;
};

/** Küçük resmin kenarı (px). Kartın metin satırlarıyla aynı yükseklikte kalır (3 satır × 22 px). */
const THUMBNAIL_SIZE = 64;

// 03 · GNL-4.1-T2 (AC3): tür etiketi, metnin ilk 3 satırı, saat; görsel varsa ilk görselin küçük resmi ve görsel
// sayısı. Tarih ve program günü kartta değil, günün başlığında (journal-days.ts).
// 23 · GNL-1.2-T4 (AC4): program dışı günde kayıtta "Program dışı gün" etiketi görünür.
// 24 · GNL-1.3-T3: tür etiketi EntryKindBadge (ikon + ad, tasarım sistemi §4.4; Akış ve Profil'le aynı bileşen).
// 32 · GNL-1.12-T3 (AC4): düzenlenen kayıtta "Düzenlendi" ve son düzenleme zamanı.
// Görünürlük simgesi yok: görünürlük 6 Aralık PO revizyonuyla kaldırıldı (GNL-1.8 AC3), her kayıt programa açık.
function RecordCard({ record, onPress }: Props) {
  const kindLabel = labelForKind(record.kind);
  const time = istanbulTimeOf(record.createdAt);
  const edited = record.editedAt ? `Düzenlendi · ${formatEditedAt(record.editedAt)}` : null;
  const images =
    record.imageCount === 0 ? '' : record.imageCount === 1 ? ', 1 görsel' : `, ${record.imageCount} görsel`;

  return (
    <Pressable
      onPress={onPress ? () => onPress(record) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${formatRecordDate(record.recordDate)} ${time}, ${kindLabel} kaydı${record.isOffProgram ? `, ${OFF_PROGRAM_LABEL}` : ''}${images}${edited ? `, ${edited}` : ''}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.tags}>
        <EntryKindBadge kind={record.kind} />
        {record.isOffProgram ? <OffProgramTag /> : null}
      </View>

      <View style={styles.content}>
        <Text style={styles.body} numberOfLines={3}>
          {record.body}
        </Text>
        {record.imageCount > 0 ? (
          <View style={styles.thumbnail} testID="record-card-thumbnail">
            {record.thumbnailUri ? (
              <Image source={{ uri: record.thumbnailUri }} style={styles.thumbnailImage} accessibilityIgnoresInvertColors />
            ) : null}
            {record.imageCount > 1 ? (
              <View style={styles.count}>
                <Text style={styles.countText}>{record.imageCount}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={styles.meta}>
        <Text style={styles.metaText}>{time}</Text>
        {edited ? <Text style={styles.metaText}>{edited}</Text> : null}
      </View>
    </Pressable>
  );
}

export default memo(RecordCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    // Tasarım: 0 5px 35px rgba(30,34,40,0.07)
    shadowColor: '#1E2228',
    shadowOpacity: 0.07,
    shadowRadius: 17,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  body: {
    flex: 1,
    fontFamily: FONT.regular,
    fontSize: 15,
    lineHeight: 22,
    color: '#212121',
  },
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#EEF0F3',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  // Görsel sayısı küçük resmin sağ alt köşesinde (birden fazla görselde).
  count: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    minWidth: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(28,31,36,0.75)',
    alignItems: 'center',
  },
  countText: {
    fontFamily: FONT.semibold,
    fontSize: 12,
    lineHeight: 18,
    color: '#FFFFFF',
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: 2,
  },
  metaText: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#60697B',
  },
});
