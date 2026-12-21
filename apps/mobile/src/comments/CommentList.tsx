import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Avatar from '../ui/Avatar';
import Text from '../ui/AppText';
import Icon from '../ui/Icon';
import { formatCommentAge, type EntryComment } from './comment-types';

type Props = {
  comments: EntryComment[];
  now: number;
  onDelete: (id: string) => void;
};

/** Kayıt detayındaki yorumlar: başlık ve sayı, altında sırayla yorumlar; boşken ilk yorumu davet eden kısa bir not. */
export default function CommentList({ comments, now, onDelete }: Props) {
  const confirmDelete = (id: string) =>
    Alert.alert('Yorum silinsin mi?', 'Bu işlem geri alınamaz.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => onDelete(id) },
    ]);

  return (
    <View style={styles.root} testID="comment-list">
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Yorumlar
        </Text>
        {comments.length > 0 ? (
          <View style={styles.countPill}>
            <Text style={styles.countText}>{comments.length}</Text>
          </View>
        ) : null}
      </View>

      {comments.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Icon name="chat" color={RENK.baglanti} size={18} />
          </View>
          <Text style={styles.emptyText}>Henüz yorum yok. İlk yorumu sen yaz.</Text>
        </View>
      ) : (
        comments.map((comment) => (
          <View
            key={comment.id}
            style={styles.row}
            accessible
            accessibilityLabel={`${comment.own ? 'Sen' : comment.authorName}${comment.author ? ', kayıt sahibi' : ''}, ${formatCommentAge(comment.createdAt, now)}: ${comment.body}`}
            accessibilityActions={comment.own ? [{ name: 'delete', label: 'Yorumu sil' }] : undefined}
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === 'delete') confirmDelete(comment.id);
            }}
          >
            <Avatar initials={comment.initials} size={34} own={comment.own} />
            <View style={[styles.bubble, (comment.own || comment.author) && styles.bubbleMine]}>
              <View style={styles.meta}>
                <Text style={styles.name} numberOfLines={1}>
                  {comment.own ? 'Sen' : comment.authorName}
                </Text>
                <Text style={styles.age}>{formatCommentAge(comment.createdAt, now)}</Text>
              </View>
              <Text style={styles.body} selectable>
                {comment.body}
              </Text>
              {comment.own ? (
                <Pressable
                  testID={`comment-delete-${comment.id}`}
                  onPress={() => confirmDelete(comment.id)}
                  hitSlop={10}
                  style={styles.deleteButton}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <Text style={styles.deleteText}>Sil</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14, marginTop: 6 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24, color: RENK.metin },
  countPill: { minWidth: 24, height: 22, paddingHorizontal: 7, borderRadius: 11, backgroundColor: RENK.yumusak, alignItems: 'center', justifyContent: 'center' },
  countText: { fontFamily: FONT.bold, fontSize: 12, color: RENK.baglanti },
  empty: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  emptyIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: RENK.yumusak, alignItems: 'center', justifyContent: 'center' },
  emptyText: { flex: 1, fontFamily: FONT.medium, fontSize: 14, lineHeight: 20, color: RENK.ikincil },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bubble: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 18,
    // Sivri köşe avatara bakar: balon, yorumu yazan kişiden çıkıyormuş gibi görünür.
    borderTopLeftRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(33,33,33,0.05)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 3,
  },
  // Kendi yorumun ve kayıt sahibinin yorumu renkli: konuşmada kimin yazdığı tek bakışta ayrılır.
  bubbleMine: { backgroundColor: RENK.yumusak, borderColor: 'rgba(250,183,88,0.55)' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, fontFamily: FONT.bold, fontSize: 14, lineHeight: 19, color: RENK.metin },
  age: { fontFamily: FONT.medium, fontSize: 12, color: RENK.ikincil },
  body: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 21, color: RENK.metin },
  deleteButton: { alignSelf: 'flex-start', marginTop: 2 },
  deleteText: { fontFamily: FONT.semibold, fontSize: 12, color: RENK.ikincil },
});
