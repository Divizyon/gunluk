import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import EntryKindBadge from './EntryKindBadge';
import OffProgramTag from './OffProgramTag';
import RemovedNotice from './RemovedNotice';
import TagList from './TagList';
import GainNote from './GainNote';
import type { RecordDetail } from './record-types';
import { formatCreatedAt, formatEditedAt, formatProgramDay } from './record-labels';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { MOCK_ID_PREFIX, mockSquadRecord } from '../feed/mock-squad-posts';
import { fetchRecord } from './record-detail-query';
import ReactionBar from '../reactions/ReactionBar';
import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import GlassButton from '../ui/glass/GlassButton';
import Text from '../ui/AppText';
import RecordImageViewer from './RecordImageViewer';
import Icon from '../ui/Icon';
import CommentComposer from '../comments/CommentComposer';
import CommentList from '../comments/CommentList';
import { sampleComments, type EntryComment } from '../comments/comment-types';
import { initialsOf } from '../lib/person-name';
import { useAsyncData } from '../lib/use-async-data';
import { fetchProfile } from '../profile/profile-query';
import { squadIdentity } from '../feed/squad-identity';
import Avatar from '../ui/Avatar';
import GlassView from '../ui/glass/GlassView';
import { fetchRecordAuthor, type RecordAuthor } from './record-author-query';

type Props = {
  recordId: string;
  /** Kayıt okununca çağrılır; route "Düzenle"yi sahibine göstermek için kullanır (31 · GNL-1.12-T2). */
  onLoaded?: (record: RecordDetail) => void;
};

type State =
  | { status: 'loading' }
  | { status: 'ready'; record: RecordDetail }
  | { status: 'not_found' }
  | { status: 'error' };

// 21 · GNL-1.10-T3 (AC4): karta dokununca tam metin ve görsellerle detay açılır.
// Görünürlük bilgisi yok: PO revizyonuyla (6 Aralık, GNL-1.8) her kayıt programa kayıtlı herkese açık.
// 23 · GNL-1.2-T4 (AC4, AC5): oluşturulma tarihi-saati, program günü, sprint ve Program dışı gün etiketi.
// 24 · GNL-1.3-T3: tür etiketi EntryKindBadge (Akış ve Profil'le aynı bileşen).
// Görünüm tasarım dosyasından (Demo Tasarımı · Kayıt detayı): etiketler, altında tek satır gri bilgi
// (tarih-saat · program günü · sprint), metin, görseller; Düzenlendi altta bilgi kartında.
// Düzenlemeden (31 · GNL-1.12-T2) dönünce kayıt sessizce yeniden okunur (yükleniyor göstergesi çıkmaz).
// 07 · GNL-5.3-T2: metin ve görsellerin altında tepki çubuğu (akıştaki kartla aynı bileşen).
// 10 · GNL-5.4-T1: detayda tepki sayısına dokununca tepki bırakanlar listesi açılır.
// Diğer story'ler bu ekrana ekleme yapar: sil.
export default function RecordDetailScreen({ recordId, onLoaded }: Props) {
  const [state, setState] = useState<State>({ status: 'loading' });
  // Tam ekran galeride açık görselin sırası (kapalıyken null); 26 · GNL-1.7-T3.
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // "Tekrar dene" bu sayacı artırır; yükleme effect'i yeniden çalışır.
  const [attempt, setAttempt] = useState(0);
  // Yorum prototipi: yorumlar yalnız bu ekranda tutulur, veritabanına yazılmaz (yorum tablosu henüz yok).
  const [comments, setComments] = useState<EntryComment[] | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const { data: profile } = useAsyncData(fetchProfile);
  // Yazar satırı (yerel tasarım): kaydı yazanın adı, resmi ve squad'ı; okunamazsa satır sade kalır.
  const ownerId = state.status === 'ready' ? state.record.ownerId : null;
  const [author, setAuthor] = useState<{ ownerId: string; data: RecordAuthor } | null>(null);
  useEffect(() => {
    if (!ownerId) return;
    let cancelled = false;
    // Örnek squad gönderisinin yazarı uydurmadır, veritabanında yoktur.
    const load = ownerId.startsWith(MOCK_ID_PREFIX)
      ? mockSquadRecord(recordId).then((mock) => mock?.author ?? Promise.reject(new Error('Örnek yazar yok')))
      : fetchRecordAuthor(ownerId);
    load
      .then((data) => {
        if (!cancelled) setAuthor({ ownerId, data });
      })
      .catch((error: unknown) => console.error('Kayıt yazarı okunamadı', error));
    return () => {
      cancelled = true;
    };
  }, [ownerId, recordId]);
  const scrollRef = useRef<ScrollViewInstance>(null);
  // Route her çizimde yeni fonksiyon verebilir; kayıt bu yüzden yeniden okunmasın diye son hâli ref'te tutulur.
  const onLoadedRef = useRef(onLoaded);
  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  useEffect(() => {
    let cancelled = false;
    // Akış'taki örnek squad gönderileri (yerel tasarım) veritabanında yok; detayları örnek veriden kurulur.
    const load = recordId.startsWith(MOCK_ID_PREFIX)
      ? mockSquadRecord(recordId).then((mock) => mock?.record ?? null)
      : fetchRecord(recordId);
    load
      .then((record) => {
        if (cancelled) return;
        setState(record ? { status: 'ready', record } : { status: 'not_found' });
        if (record) onLoadedRef.current?.(record);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error('Kayıt detayı yüklenemedi', error);
        setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [recordId, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }, []);

  const reload = useCallback(() => setAttempt((previous) => previous + 1), []);
  useReloadOnFocus(reload);

  if (state.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (state.status === 'not_found') {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>Bu kayıt bulunamadı.</Text>
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>Kayıt yüklenemedi.</Text>
        <GlassButton label="Tekrar dene" onPress={retry} />
      </View>
    );
  }

  const { record } = state;
  const programDay = formatProgramDay(record.programDay);
  // Bilgi satırı: "12. gün · Sprint 1" (tarih-saat üst çubukta). Boş olan parça atlanır.
  const metaParts = [formatCreatedAt(record.createdAt), programDay, record.sprintName];
  const metaLine = [programDay, record.sprintName].filter((part): part is string => Boolean(part)).join(' · ');
  const writer = author && author.ownerId === record.ownerId ? author.data : null;
  const squad = squadIdentity(writer?.squadName ?? null);
  const accent = squad?.color ?? RENK.turuncuKoyu;
  // Ekran okuyucu sprint adını "Sprint: …" diye okur (#62'deki gibi).
  const metaLabel = [metaParts[1], record.sprintName ? `Sprint: ${record.sprintName}` : null]
    .filter((part): part is string => Boolean(part))
    .join(', ');

  const ownInitials = profile ? initialsOf(profile.name, profile.surname) : '?';
  const viewerIsOwner = record.ownerId === record.viewerId;
  // Örnek yorumlar, bakanın kaydın sahibi olup olmadığı bilinince kurulur (prototip).
  const shown = comments ?? sampleComments(now, viewerIsOwner, ownInitials);

  const sendComment = (body: string) => {
    const at = Date.now();
    setNow(at);
    setComments([...shown, { id: `local-${at}`, authorName: 'Sen', initials: ownInitials, own: true, author: viewerIsOwner, body, createdAt: at }]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* 04 · GNL-8.2-T2: yayından kaldırılan kayıtta sahibi bilgiyi ve gerekçeyi görür. */}
      {record.removalReason !== null ? <RemovedNotice reason={record.removalReason} /> : null}

      {/* Kayıt kâğıdı: üstte yazar, sağ üstte tür; altında bilgi, metin, görseller ve tepkiler. */}
      <GlassView variant="flat" radius={28} style={styles.paper}>
        <View style={styles.author}>
          <Avatar
            initials={writer ? initialsOf(writer.initials.name, writer.initials.surname) : '?'}
            size={44}
            own={viewerIsOwner}
            uri={writer?.avatarUri ?? null}
          />
          <View style={styles.authorText}>
            <Text style={styles.authorName} numberOfLines={1}>
              {viewerIsOwner ? 'Sen' : (writer?.name ?? 'Katılımcı')}
            </Text>
            {writer?.squadName ? (
              <Text style={[styles.authorSquad, { color: accent }]} numberOfLines={1}>
                {writer.squadName}
              </Text>
            ) : null}
          </View>
          <EntryKindBadge kind={record.kind} />
        </View>

        {metaLine || record.isOffProgram ? (
          <View style={styles.metaRow}>
            {metaLine ? (
              <Text style={styles.secondary} accessibilityLabel={metaLabel}>
                {metaLine}
              </Text>
            ) : null}
            {record.isOffProgram ? <OffProgramTag /> : null}
          </View>
        ) : null}

        <Text style={styles.body} selectable>
          {record.body}
        </Text>

        {record.gain ? <GainNote gain={record.gain} /> : null}

        <TagList tags={record.tags} />

        {record.images.length > 0 ? (
          <View style={styles.images}>
            {record.images.map((image, i) => (
              <RecordImageView
                key={image.id}
                uri={image.source.uri}
                label={`Görsel ${i + 1} / ${record.images.length}`}
                onOpen={() => setOpenIndex(i)}
              />
            ))}
          </View>
        ) : null}
        {/* Görseller okunamadıysa sebepsiz boş kalmasın: ne olduğunu söyler, dokununca yeniden dener. */}
        {!record.imagesComplete ? (
          <Pressable onPress={reload} accessibilityRole="button" style={styles.imagesFailed}>
            <Text style={styles.imagesFailedText}>Görseller yüklenemedi. Tekrar dene.</Text>
          </Pressable>
        ) : null}

        <View style={styles.footer}>
          <ReactionBar entryId={record.id} viewerId={record.viewerId} initial={record.reactions} showReactors />
          {/* 32 · GNL-1.12-T3 (AC4): düzenlenen kayıtta etiket ve son düzenleme zamanı. */}
          {record.editedAt ? (
            <View style={styles.edited} accessible accessibilityLabel={`Düzenlendi, ${formatEditedAt(record.editedAt)}`}>
              <Icon name="pencil" color={RENK.ikincil} size={13} />
              <Text style={styles.editedText}>{`Düzenlendi · ${formatEditedAt(record.editedAt)}`}</Text>
            </View>
          ) : null}
        </View>
      </GlassView>
      <RecordImageViewer images={record.images} openIndex={openIndex} onClose={() => setOpenIndex(null)} />

      {/* Yorumlar (yerel tasarım prototipi): tepkilerin ve bilgi kartının altında, sırayla. */}
      <CommentList comments={shown} now={now} onDelete={(id) => setComments(shown.filter((c) => c.id !== id))} />
    </ScrollView>
    <CommentComposer initials={ownInitials} onSend={sendComment} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 18 },
  paper: { padding: 18, gap: 14 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  authorText: { flex: 1, minWidth: 0 },
  authorName: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 21, color: RENK.metin },
  authorSquad: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: -4 },
  secondary: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  body: { fontFamily: FONT.regular, fontSize: 17, lineHeight: 27, color: RENK.metin },
  // Görseller kartın kenarından kenarına: yanlarda boşluk kalmaz, aralarında ince bir çizgi kadar boşluk.
  images: { gap: 3, marginHorizontal: -18 },
  imageFrame: { overflow: 'hidden', backgroundColor: RENK.bgMuted },
  imagesFailed: { minHeight: 44, justifyContent: 'center' },
  imagesFailedText: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 20, color: RENK.hata },
  footer: {
    gap: 10,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(33,33,33,0.1)',
  },
  edited: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  editedText: { fontFamily: FONT.medium, fontSize: 12, color: RENK.ikincil },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  infoText: { fontFamily: FONT.medium, fontSize: 15, color: RENK.metin },
});

/**
 * Kayıttaki bir görsel: tamamı görünür (kırpılmaz), oranı yüklenince bilinir. Dokununca tam ekran galeri açılır
 * (yana kaydırılır, elle büyütülür).
 */
function RecordImageView({ uri, label, onOpen }: { uri: string; label: string; onOpen: () => void }) {
  // Yüklenene kadar 4:3 yer tutulur; sonra görselin kendi oranına geçer.
  const [ratio, setRatio] = useState(4 / 3);
  return (
    <Pressable onPress={onOpen} accessibilityRole="imagebutton" accessibilityLabel={`${label}. Tam ekran aç`} style={styles.imageFrame}>
      <Image
        source={{ uri }}
        style={{ width: '100%', aspectRatio: ratio }}
        resizeMode="contain"
        onLoad={(event) => {
          const { width, height } = event.nativeEvent.source;
          if (width > 0 && height > 0) setRatio(width / height);
        }}
      />
    </Pressable>
  );
}
