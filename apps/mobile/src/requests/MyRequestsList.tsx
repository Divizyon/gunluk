import { useMemo, useState, type ReactElement } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassButton from '../ui/glass/GlassButton';
import { BOTTOM_BAR_SPACE } from '../ui/glass/layout';
import Icon from '../ui/Icon';
import { formatDate } from '../utils/format-date';
import type { RequestListItem } from './my-requests';
import { dayBucketOf } from './request-groups';
import { requestStatusColors, requestStatusName, requestTypeColors } from './request-badge-colors';

type Props = {
  requests: RequestListItem[];
  // "Talep oluştur" düğmesi: formu açma işini ekranı kullanan yer yapar.
  onCreateRequest: () => void;
  // Satıra dokununca: talep detayı (GNL-2.6-T3) bu fonksiyonla açılır.
  onSelectRequest?: (request: RequestListItem) => void;
  // Aşağı çekip yenileme ve listenin sonuna gelince sonraki sayfa (09 · sayfalama).
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  // Listenin altında: sonraki sayfa yükleniyor / yüklenemedi.
  footer?: ReactElement | null;
  // 34 · GNL-2.R2: boş liste, arama varsa "Aramana uyan talep yok", filtre varsa "Bu filtreye uyan talep yok" der.
  // Arama veritabanında yapılır (my-requests-query.ts); liste gelen talepleri olduğu gibi gösterir.
  filtered?: boolean;
  searching?: boolean;
};

/** Kartta açılma zamanı: "14.12.2026 09:47" (cihazın saat dilimine göre). */
export function formatOpenedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatDate(iso)} ${hours}:${minutes}`;
}

/** Karttaki üstlenen: ilk üstlenen, birden çoksa "+N"; kimse üstlenmediyse "Sorumlu bekleniyor". */
export function claimedByText(claimedBy: string[]): string {
  const [first, ...rest] = claimedBy;
  if (first === undefined) return 'Sorumlu bekleniyor';
  return rest.length > 0 ? `${first} +${rest.length}` : first;
}

export default function MyRequestsList({
  requests,
  onCreateRequest,
  onSelectRequest,
  refreshing = false,
  onRefresh,
  onEndReached,
  footer = null,
  filtered = false,
  searching = false,
}: Props) {
  // Sıra (en yeniden en eskiye) sorgudan gelir; sayfalar eklendikçe bozulmasın diye burada yeniden sıralanmaz.
  const [now] = useState(() => Date.now());
  // Satırlar gün başlıklarının altında tek bir beyaz grup kartında (Bugün, Dün, Bu hafta, Daha önce).
  const items = useMemo(() => {
    const out: ListItem[] = [];
    let bucket: string | null = null;
    requests.forEach((request, index) => {
      const next = dayBucketOf(request.createdAt, now);
      if (next !== bucket) {
        out.push({ kind: 'header', key: `h-${next}`, label: next });
        bucket = next;
      }
      const following = requests[index + 1];
      const last = !following || dayBucketOf(following.createdAt, now) !== next;
      const first = out[out.length - 1]?.kind === 'header';
      out.push({ kind: 'row', key: request.id, request, first, last });
    });
    return out;
  }, [requests, now]);
  const shown = requests;
  const isEmpty = shown.length === 0;

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.key}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={isEmpty ? [styles.list, styles.emptyContainer] : styles.list}
      // Boş liste de FlatList içinde: aşağı çekip yenileme orada da çalışsın.
      ListEmptyComponent={
        searching || filtered ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {searching ? 'Aramana uyan talep yok' : 'Bu filtreye uyan talep yok'}
            </Text>
            <Text style={styles.emptyDescription}>
              {searching ? 'Başka bir sözcükle aramayı dene.' : 'Filtreyi kaldırıp bütün taleplere dönebilirsin.'}
            </Text>
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Henüz talep yok</Text>
            <Text style={styles.emptyDescription}>
              Bir önerin ya da destek ihtiyacın olduğunda buradan talep oluşturabilirsin.
            </Text>
            <GlassButton
              label="Talep oluştur"
              height={48}
              onPress={onCreateRequest}
              icon={<Icon name="plus" color={RENK.turuncuUstu} size={20} />}
              style={styles.createButton}
            />
          </View>
        )
      }
      ListFooterComponent={footer ?? undefined}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={RENK.metin} colors={[RENK.metin]} />
        ) : undefined
      }
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      renderItem={({ item }) =>
        item.kind === 'header' ? (
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {item.label.toLocaleUpperCase('tr-TR')}
          </Text>
        ) : (
          <RequestRow
            request={item.request}
            now={now}
            first={item.first}
            last={item.last}
            onPress={onSelectRequest ? () => onSelectRequest(item.request) : undefined}
          />
        )
      }
    />
  );
}

/** Kartta kısa zaman: "şimdi", "25 dk önce", "3 sa önce", "Dün", daha eskisi "14.12". */
export function formatAgo(iso: string, now: number): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '-';
  const minutes = Math.floor((now - time) / 60000);
  if (minutes < 1) return 'şimdi';
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} sa önce`;
  if (hours < 48) return 'Dün';
  return formatDate(iso).slice(0, 5);
}

/** Satırdaki kısa zaman: bugün "25 dk" / "3 sa", dün saat ("14:20"), daha eskisi gün ("14.12"). Gün başlığı zaten var. */
function formatRowTime(iso: string, now: number): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '-';
  const bucket = dayBucketOf(iso, now);
  if (bucket === 'Bugün') {
    const minutes = Math.max(0, Math.floor((now - time) / 60000));
    if (minutes < 1) return 'şimdi';
    return minutes < 60 ? `${minutes} dk` : `${Math.floor(minutes / 60)} sa`;
  }
  if (bucket === 'Dün') {
    const date = new Date(iso);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
  return formatDate(iso).slice(0, 5);
}

type ListItem =
  | { kind: 'header'; key: string; label: string }
  | { kind: 'row'; key: string; request: RequestListItem; first: boolean; last: boolean };

// Satır (yerel tasarım çalışması, posta kutusu gibi hızlı taranır): solda türün renkli yuvarlak ikonu; ortada başlık
// ve altında tek gri satır (tür · kim üstlendi); sağda zaman ve durumun renkli noktası. Kişinin kendi talebinde
// ikonun köşesinde turuncu nokta, alt satırın başında "Sen".
function RequestRow({
  request,
  now,
  first,
  last,
  onPress,
}: {
  request: RequestListItem;
  now: number;
  first: boolean;
  last: boolean;
  onPress?: () => void;
}) {
  const type = requestTypeColors(request.typeName);
  const status = requestStatusColors(request.status);
  const statusName = requestStatusName(request.status, request.statusLabel);
  const trackingNo = request.trackingNo.startsWith('#') ? request.trackingNo : `#${request.trackingNo}`;
  const who = request.claimedBy.length > 0 ? claimedByText(request.claimedBy) : request.status === 'open' ? 'Sorumlu bekleniyor' : null;
  return (
    <Pressable
      style={({ pressed }) => [styles.row, first && styles.rowFirst, last && styles.rowLast, pressed && styles.pressed]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${request.title}. ${request.typeName}, ${trackingNo}. Durum: ${statusName}. ${request.isMine ? 'Senin talebin' : request.ownerName}, ${formatOpenedAt(request.createdAt)}. ${claimedByText(request.claimedBy)}`}
    >
      <View style={[styles.typeCircle, { backgroundColor: type.background }]}>
        <Icon name="requests" color={type.color} size={19} bold />
        {request.isMine ? <View style={styles.mineDot} /> : null}
      </View>
      <View style={[styles.rowBody, !last && styles.rowDivider]}>
        <View style={styles.rowTop}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {request.title}
          </Text>
          <Text style={styles.timeText}>{formatRowTime(request.createdAt, now)}</Text>
        </View>
        <View style={styles.rowBottom}>
          <Text style={styles.metaText} numberOfLines={1}>
            {request.isMine ? <Text style={styles.mineText}>Sen · </Text> : null}
            {request.typeName}
            {who ? ` · ${who}` : ''}
          </Text>
          <View style={[styles.statusPill, { backgroundColor: status.background }]}>
            <View style={[styles.statusDot, { backgroundColor: status.color }]} />
            <Text style={[styles.statusText, { color: status.color }]}>{statusName}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// Ölçüler tasarımdan: yan boşluk 16, kart köşesi 22, kartlar arası 12.
const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingTop: 2, paddingBottom: BOTTOM_BAR_SPACE },
  sectionTitle: {
    fontFamily: FONT.bold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    color: RENK.ikincil,
    marginTop: 14,
    marginBottom: 8,
    marginLeft: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 14, backgroundColor: RENK.yuzey },
  rowFirst: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 4 },
  rowLast: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20, paddingBottom: 4 },
  pressed: { backgroundColor: '#F6F7FA' },
  typeCircle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  mineDot: {
    position: 'absolute',
    right: -1,
    top: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: RENK.turuncuKoyu,
    borderWidth: 2,
    borderColor: RENK.yuzey,
  },
  rowBody: { flex: 1, minWidth: 0, paddingVertical: 13, paddingRight: 14, gap: 5 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(33,33,33,0.12)' },
  rowTop: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  rowTitle: { flex: 1, minWidth: 0, fontFamily: FONT.bold, fontSize: 16, lineHeight: 21, color: RENK.metin },
  timeText: { fontFamily: FONT.medium, fontSize: 12, color: RENK.ikincil },
  rowBottom: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { flex: 1, minWidth: 0, fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  mineText: { fontFamily: FONT.semibold, color: RENK.baglanti },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, height: 22, borderRadius: 11 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontFamily: FONT.bold, fontSize: 11 },
  emptyContainer: { flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  emptyTitle: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24, color: RENK.metin, textAlign: 'center' },
  emptyDescription: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.ikincil, textAlign: 'center' },
  createButton: { marginTop: 8 },
});
