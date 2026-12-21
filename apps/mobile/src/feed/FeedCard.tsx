import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import EntryKindBadge, { KIND_STYLES } from '../records/EntryKindBadge';
import TagList from '../records/TagList';
import Avatar from '../ui/Avatar';
import { CARD_SHADOW } from '../ui/card-shadow';
import { initialsOf } from '../lib/person-name';
import { useTapGuard } from '../lib/use-tap-guard';
import { longPressHaptic } from '../lib/haptics';
import { useMembership } from '../oturum/membership';
import { useEntryReactions } from '../reactions/use-entry-reactions';
import { MOCK_ID_PREFIX } from './mock-squad-posts';
import QuickReactionPopup from './QuickReactionPopup';
import { formatEntryWhen } from './entry-time';
import FeedImageStack from './FeedImageStack';
import { squadIdentity } from './squad-identity';
import type { FeedEntry } from './feed-query';
import Text from '../ui/AppText';
import Icon from '../ui/Icon';

type FeedCardProps = {
  entry: FeedEntry;
  /** İstanbul'daki bugün (YYYY-MM-DD); "Bugün" / "Dün" etiketi için. */
  today: string;
  /** Anlık Akış paylaşımına dokununca Anlık Akış sekmesine geçilir (task 19). */
  onOpenLive?: () => void;
};

/**
 * Akıştaki kayıt kartı (tasarım: "Akış"): avatar, ad, "Squad · gün · saat", tür etiketi ve kayıt metni (en çok 4 satır).
 * Karta dokununca kayıt detayı açılır. Karta uzun basınca hızlı ifade balonu açılır; emojiye dokunmak tepki bırakır
 * (Sueda'nın 20 Aralık isteği). Kartta yalnız kişinin kendi tepkisi küçük bir rozetle görünür; tepki listesi ve
 * sayılar detaydadır. Pasif katılımcıda balon açılmaz (asıl engel RLS'te).
 * Okuma izni RLS'tedir: programdaki herkesin kaydının detayı açılır, "Düzenle" yalnız sahibine görünür.
 * Kartta tür etiketi, metin, etiketler (42 · GNL-1.14-T3) ve görseller var; yorum alanı ilgili task onaylanınca eklenecek.
 */
export default function FeedCard({ entry, today, onOpenLive }: FeedCardProps) {
  const tap = useTapGuard();
  const readOnly = useMembership() === 'passive';
  // Örnek ekip kayıtları ve Anlık Akış paylaşımları veritabanında yok; tepkileri yalnız ekranda tutulur.
  const localOnly = entry.id.startsWith(MOCK_ID_PREFIX) || entry.live !== undefined;
  const reactions = useEntryReactions(entry.id, entry.viewerId, entry.reactions, localOnly);
  const [popupY, setPopupY] = useState<number | null>(null);
  const openReactions = (pageY: number) => {
    if (readOnly) return;
    longPressHaptic();
    setPopupY(pageY);
  };
  const mine = reactions.state.mine;
  const hasImages = entry.images.count > 0;
  // Ekip adı yazarın altında; paylaşım zamanı metnin altında durur.
  const when = formatEntryWhen(entry.createdAt, today);
  // Squad adı yazarın altında, renksiz (squad renkleri kullanılmaz; şerit tür rengini taşır).
  const squad = squadIdentity(entry.squadName);
  const content = (
    <>
      <View style={styles.header}>
        <Avatar
          initials={initialsOf(entry.authorInitials.name, entry.authorInitials.surname)}
          size={40}
          own={entry.isMine}
          uri={entry.authorAvatarUri}
        />
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={1}>
            {entry.authorName ?? 'Katılımcı'}
          </Text>
          {squad ? (
            <View style={styles.squadRow}>
              <Text style={styles.meta} numberOfLines={1}>
                {squad.name}
              </Text>
            </View>
          ) : null}
        </View>
        {/* Tür etiketi sağ üstte (deneme): metin sütunu doğrudan yazıyla başlar. */}
        <View style={styles.kindCorner}>
          {entry.live ? <LiveBadge /> : <EntryKindBadge kind={entry.kind} />}
        </View>
      </View>
      {entry.live ? (
        <View style={styles.liveBody}>
          {entry.body ? <Text style={styles.body}>{entry.body}</Text> : null}
          <View style={[styles.livePhoto, { aspectRatio: liveAspect(entry.live) }]}>
            <Image source={{ uri: entry.live.uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Paylaşılan fotoğraf" />
          </View>
          <WhenRow when={when} mine={mine} />
        </View>
      ) : (
        <View style={styles.bodyRow}>
          <View style={styles.bodyText}>
            <Text style={styles.body} numberOfLines={hasImages ? 5 : 4}>
              {entry.body}
            </Text>
            <TagList tags={entry.tags} />
            <WhenRow when={when} mine={mine} />
          </View>
          {hasImages ? (
            <FeedImageStack uris={entry.images.previewUris} count={entry.images.count} />
          ) : null}
        </View>
      )}
    </>
  );

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.card, (pressed || popupY !== null) && styles.pressed]}
        onTouchStart={tap.onTouchStart}
        onTouchMove={tap.onTouchMove}
        onPress={tap.guard(() =>
          entry.live ? onOpenLive?.() : router.push({ pathname: '/my-records/[id]', params: { id: entry.id } }),
        )}
        delayLongPress={350}
        // Liste kayarken Pressable uzun basmayı iptal eder; balon yalnız parmak dururken açılır.
        onLongPress={(event: GestureResponderEvent) => openReactions(event.nativeEvent.pageY)}
        accessibilityRole="button"
        accessibilityHint={entry.live ? "Akış'ı açar" : 'Kaydın detayını açar'}
        accessibilityActions={readOnly ? undefined : [{ name: 'longpress', label: 'İfade bırak' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'longpress') openReactions(300);
        }}
      >
        {/* Sol şerit kayıt türünün rengi (filtre başlıklarıyla aynı; Sueda'nın 20 Aralık kararı). Akış paylaşımında tür yok. */}
        {entry.live ? null : <View style={[styles.stripe, { backgroundColor: KIND_STYLES[entry.kind].color }]} />}
        {content}
        {reactions.error ? (
          <Text style={styles.reactionError} accessibilityLiveRegion="polite">
            {reactions.error}
          </Text>
        ) : null}
      </Pressable>
      {popupY !== null ? (
        <QuickReactionPopup anchorY={popupY} mine={mine} onPick={reactions.toggle} onClose={() => setPopupY(null)} />
      ) : null}
    </>
  );
}

/** Paylaşım zamanı; kişi tepki bıraktıysa yanında kendi emojisi küçük bir rozetle durur. */
function WhenRow({ when, mine }: { when: string; mine: string | null }) {
  return (
    <View style={styles.whenRow}>
      <Text style={styles.when} numberOfLines={1}>
        {when}
      </Text>
      {mine ? (
        <View style={styles.mineBadge} accessibilityLabel={`Tepkin: ${mine}`}>
          <Text style={styles.mineEmoji}>{mine}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Anlık Akış paylaşımının fotoğrafı: liste akışı bozulmasın diye en fazla kare, en az 5:4 yatay. */
function liveAspect(live: NonNullable<FeedEntry['live']>): number {
  const ratio = live.width > 0 && live.height > 0 ? Math.min(1, Math.max(0.8, live.height / live.width)) : 1;
  return 1 / ratio;
}

/** Tür etiketinin yerinde: paylaşımın Anlık Akış'tan geldiğini söyler. */
function LiveBadge() {
  return (
    <View style={styles.liveBadge}>
      <Icon name="camera" color={RENK.turuncuUstu} size={12} bold />
      <Text style={styles.liveBadgeText}>{"Akış'tan"}</Text>
    </View>
  );
}

// Ölçüler tasarımdan: kart yarıçapı 18, iç boşluk 16, öğeler arası 12; ad 15/20, meta 13/16, metin 15/22.
const styles = StyleSheet.create({
  card: {
    backgroundColor: RENK.yuzey,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  kindCorner: { alignSelf: 'flex-start', flexShrink: 0 },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  squadRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 20, color: RENK.pasifIkon },
  meta: { flexShrink: 1, fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  whenRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 'auto' },
  when: { flexShrink: 1, fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  mineBadge: {
    height: 24,
    minWidth: 24,
    paddingHorizontal: 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.yumusak,
  },
  mineEmoji: { fontSize: 13, lineHeight: 18, includeFontPadding: false },
  reactionError: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: RENK.hata },
  // Metin sütunu görsel destesi kadar uzar; zaman satırı en alta iner.
  bodyRow: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  bodyText: { flex: 1, minWidth: 0, gap: 10, alignItems: 'flex-start' },
  body: { fontFamily: FONT.regular, fontSize: 16, lineHeight: 23, color: RENK.metin },
  liveBody: { gap: 10 },
  livePhoto: { width: '100%', borderRadius: 14, overflow: 'hidden', backgroundColor: 'rgba(118,118,128,0.12)' },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: RENK.yumusak,
  },
  liveBadgeText: { fontFamily: FONT.semibold, fontSize: 12, lineHeight: 16, color: RENK.turuncuUstu },
});
