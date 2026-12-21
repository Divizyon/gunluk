import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassButton from '../ui/glass/GlassButton';
import GlassMenu, { type GlassMenuOption } from '../ui/glass/GlassMenu';
import GlassSheet from '../ui/glass/GlassSheet';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import ScreenTopBar from '../ui/ScreenTopBar';
import { formatDate } from '../utils/format-date';
import RequestAttachments from './attachments/RequestAttachments';
import { AUDIENCE_OPTIONS } from './audience';
import MessageComposer from './messages/MessageComposer';
import RequestMessages from './messages/RequestMessages';
import type { RequestDetails } from './my-requests';
import ProjectProposalDetails from './ProjectProposalDetails';
import RequestAssignment from './RequestAssignment';
import { requestStatusColors, requestStatusName, requestTypeColors } from './request-badge-colors';
import { groupOf } from './request-groups';
import { RequestStatusBadge } from './RequestBadges';
import RequestStatusBox from './RequestStatusBox';
import { useRequestAssignment } from './use-request-assignment';
import { useKeyboardHeight } from '../ui/use-keyboard-height';

type Props = {
  // null: talep yok ya da görme yetkisi yok. Asıl korumayı veritabanı (RLS, can_see_request) yapar;
  // yetkisi olmayana talep hiç gelmez, ekran yalnızca bunu kullanıcıya söyler.
  request: RequestDetails | null;
  onBack: () => void;
  // Düzenle ve İptal et sağ üstteki ⋯ menüsünde (35 · GNL-2.R3). Hangi seçeneğin görüneceğine çağıran karar verir;
  // menü yalnız talep sahibine ve en az bir seçenek varken görünür. Kapat ve Yeniden aç durum kutusunda.
  // Verilmezse menüde "Düzenle" olmaz (19 · GNL-2.4-T2; çağıran request.canEdit'e bakar).
  onEdit?: () => void;
  // Verilmezse menüde "İptal et" olmaz (GNL-2.4-T3; çağıran request.canEdit'e bakar). Onay penceresi önce açılır.
  onCancel?: () => void;
  // İptal isteği sürerken menü seçenekleri pasif olur; iki kez basılamaz.
  cancelling?: boolean;
  // 28 · GNL-2.9-T2: "Evet, çözüldü" ve "Yeniden aç" durum kutusunda (request-outcome.ts → outcomeActions).
  canClose?: boolean;
  canReopen?: boolean;
  // Kapatma ya da yeniden açma isteği sürerken kutudaki düğmeler ve ⋯ düğmesi pasif olur.
  deciding?: boolean;
  // "Evet, çözüldü": onay penceresi olmadan çağrılır.
  onClose?: () => void;
  // Kutudaki "Ne eksik kaldı?" alanından, geçerli gerekçeyle çağrılır.
  onReopen?: (reason: string) => void;
  // Mesaj gönderilirken sunucu talebin kapandığını söylerse çağrılır: ekran talebi yeniden okur (AC5).
  onRequestChanged?: () => void;
};

type Tab = 'detail' | 'chat';

const TABS: { key: Tab; label: string }[] = [
  { key: 'detail', label: 'Detay' },
  { key: 'chat', label: 'Sohbet' },
];

type Action = 'edit' | 'cancel';

export default function RequestDetail({
  request,
  onBack,
  onEdit,
  onCancel,
  cancelling = false,
  canClose = false,
  canReopen = false,
  deciding = false,
  onClose,
  onReopen,
  onRequestChanged,
}: Props) {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  // Klavye açılınca son mesajlar görünür kalsın diye yazışma en sona kayar.
  const chatScrollRef = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    if (keyboardHeight > 0) setTimeout(() => chatScrollRef.current?.scrollToEnd({ animated: true }), 250);
  }, [keyboardHeight]);
  // Her artışta mesaj bölümü yeniden kurulur ve mesajları yeniden okur (gönderimden sonra).
  const [messagesVersion, setMessagesVersion] = useState(0);
  const [tab, setTab] = useState<Tab>('detail');
  const [cancelOpen, setCancelOpen] = useState(false);
  // Atama bir kez okunur: bilgi kutusundaki hücreler ve durum kutusundaki üstlenen adı aynı veriyi kullanır.
  // request her yeniden okumada yeni nesnedir; talep yenilenince atama da yeniden okunur.
  const assignment = useRequestAssignment(request?.id ?? null, request);

  if (request === null) {
    return (
      <View style={styles.screen}>
        <ScreenTopBar title="Talep detayı" onBack={onBack} backLabel="Talepler" />
        <View style={styles.notFound}>
          {/* Yetkisiz ve olmayan talep için aynı mesaj: talebin var olup olmadığı belli edilmez. */}
          <Text style={styles.notFoundTitle}>Talep açılamadı</Text>
          <Text style={styles.notFoundDescription}>Bu talep bulunamadı ya da görme yetkin yok.</Text>
        </View>
      </View>
    );
  }

  const audience = AUDIENCE_OPTIONS.find((o) => o.value === request.audience);
  const claimerNames =
    assignment.state.status === 'ready' && assignment.state.assignment !== null
      ? assignment.state.assignment.claimedBy
      : [];

  // ⋯ menüsü: seçenekler bugünkü kurallarla (çağıranın verdikleri). İstek sürerken hepsi pasif.
  const busy = cancelling || deciding;
  const actions: GlassMenuOption<Action>[] = [];
  if (onEdit) {
    actions.push({ value: 'edit', label: 'Düzenle', icon: <Icon name="pencil" color={RENK.metin} size={18} />, disabled: busy });
  }
  if (onCancel) {
    actions.push({
      value: 'cancel',
      label: 'İptal et',
      icon: <Icon name="close" color={RENK.hata} size={18} />,
      destructive: true,
      disabled: busy,
    });
  }
  const showActions = request.isOwner && actions.length > 0;

  function runAction(action: Action) {
    if (action === 'edit') onEdit?.();
    else setCancelOpen(true);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <GlassButton
          testID="top-bar-back"
          variant="clear"
          height={44}
          accessibilityLabel="Talepler"
          onPress={onBack}
          icon={<Icon name="chevron-left" color={RENK.metin} size={20} />}
          style={styles.back}
        />
        <View style={styles.headerTitle} pointerEvents="none">
          {tab === 'chat' ? (
            <>
              <Text style={styles.headerChatTitle} accessibilityRole="header" numberOfLines={1}>
                {request.title}
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {request.typeName} · {requestStatusName(request.status, request.statusLabel)}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.headerChatTitle} accessibilityRole="header" numberOfLines={1}>
                Talep
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {request.trackingNo.startsWith('#') ? request.trackingNo : `#${request.trackingNo}`}
              </Text>
            </>
          )}
        </View>
        <View style={styles.headerRight}>
          {showActions ? (
            <GlassMenu
              variant="round"
              testID="request-actions"
              menuTestID="request-actions-menu"
              // Düğmenin etiketi içindeki göstergenin etiketini örter; istek sürerken o da "İşlem sürüyor" der.
              accessibilityLabel={busy ? 'İşlem sürüyor' : 'Talep işlemleri'}
              options={actions}
              value={null}
              // Seçim onay penceresi açar; pencere menü kapandıktan sonra açılsın (iOS).
              changeAfterClose
              onChange={runAction}
              // İstek sürerken düğme pasif ve ⋯ yerine dönen gösterge: kullanıcı bir şeyin olduğunu görür.
              disabled={busy}
              icon={
                busy ? (
                  <ActivityIndicator size="small" color={RENK.metin} accessibilityLabel="İşlem sürüyor" />
                ) : (
                  <Icon name="dots" color={RENK.metin} size={22} />
                )
              }
            />
          ) : null}
        </View>
      </View>
      <DetailTabs tab={tab} onChange={setTab} />

      {/* Detay ve Sohbet sekmelerinin altı #EDEFF4 (tasarım §2). İkisi de bağlı kalır: sekme değişince içerik yeniden okunmaz. */}
      <View style={styles.content}>
        <View style={[styles.pane, tab !== 'detail' && styles.hidden]}>
          {/* Durum kutusundaki gerekçe alanı klavyenin altında kalmasın (iOS); Android'de pencere zaten küçülür. */}
          <ScrollView
            contentContainerStyle={[styles.detailContent, { paddingBottom: insets.bottom + 32 }]}
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
          >
            {/* Talebin kendisi: tür (kendi renginde ikonla), durum, başlık ve açıklama. Talepler listesiyle aynı dil. */}
            <GlassView variant="flat" radius={28} style={styles.card}>
              <View style={styles.cardHead}>
                <View style={[styles.typeIcon, { backgroundColor: requestTypeColors(request.typeName).background }]}>
                  <Icon name="requests" color={requestTypeColors(request.typeName).color} size={17} bold />
                </View>
                <Text style={styles.typeText} numberOfLines={1}>
                  {request.typeName}
                </Text>
                <RequestStatusBadge status={request.status} label={request.statusLabel} />
              </View>
              <Text style={styles.title} accessibilityRole="header">
                {request.title}
              </Text>
              <Text style={styles.description}>{request.description}</Text>
            </GlassView>

            <StatusSteps status={request.status} label={requestStatusName(request.status, request.statusLabel)} />

            {/* 2. bölüm: talep sahibi, açılma, kim görebilir ve atama/üstlenen bilgisi aynı kartta. */}
            <GlassView variant="flat" radius={28} style={[styles.card, styles.infoGrid]}>
              {/* Talep sahibinin adı veride yok; yalnız kendi talebinde "Sen" yazılır. */}
              {request.isOwner ? <InfoCell label="Talep sahibi" value="Sen" /> : null}
              <InfoCell label="Açılma" value={formatDate(request.createdAt)} />
              <InfoCell label="Kim görebilir" value={audience?.label ?? request.audience} />
              {/* Alt türü olmayan talepte hücre hiç görünmez. */}
              {request.subtypeName !== null ? <InfoCell label="Alt tür" value={request.subtypeName} /> : null}
              {/* 24 · GNL-2.5-T2: atanan grup/kişi ve üstlenenler; kendi verisini okur, ekran açıkken güncellenir. */}
              <RequestAssignment loadState={assignment.state} onRetry={assignment.retry} />
            </GlassView>

            {/* 3. bölüm. Ekler (GNL-2.2-T4, AC5): talebi görebilen herkese görünür; yetkiyi veritabanı korur. Eki yoksa bölüm çizilmez. */}
            <RequestAttachments requestId={request.id} />
            {/* 22 · GNL-2.3-T3: yalnız proje önerisinde dört alan; diğer türlerde bileşen hiçbir şey çizmez. */}
            <ProjectProposalDetails requestTypeCode={request.typeCode} proposal={request.projectProposal} />

            {/* 4. bölüm: kesik çizgili durum kutusu (35 · GNL-2.R3); çözüm (27 · GNL-2.8-T1), kapat ve yeniden aç burada. */}
            <RequestStatusBox
              request={request}
              claimerNames={claimerNames}
              canClose={canClose}
              canReopen={canReopen}
              busy={deciding}
              onClose={onClose}
              onReopen={onReopen}
            />
          </ScrollView>
        </View>

        <View style={[styles.pane, tab !== 'chat' && styles.hidden]}>
          <ScrollView ref={chatScrollRef} contentContainerStyle={styles.chatContent} keyboardShouldPersistTaps="handled">
            {/* Yazışma (25 · GNL-2.10-T3): kendi yükleme ve hata durumu var; okunamazsa detay açık kalır. */}
            <RequestMessages key={messagesVersion} requestId={request.id} />
          </ScrollView>
          {/* Mesaj yazma (CU-z8r3fe9h4v): kapalı ve iptal edilmiş talepte pasif, nedeni yazar. */}
          {/* Klavye açıkken mesaj alanı klavyenin hemen üstüne çıkar (KeyboardAvoidingView başlığı hesaba katmıyordu). */}
          <View style={[styles.composer, { paddingBottom: keyboardHeight > 0 ? keyboardHeight + 12 : insets.bottom + 12 }]}>
            <MessageComposer
              requestId={request.id}
              status={request.status}
              onSent={() => setMessagesVersion((n) => n + 1)}
              onClosed={onRequestChanged}
            />
          </View>
        </View>
      </View>

      {onCancel ? (
        <GlassSheet
          visible={cancelOpen}
          title="Talep iptal edilsin mi?"
          description="Sorumlular bu talebe artık bakmaz. Bu işlem geri alınamaz."
          confirmLabel="İptal et"
          onCancel={() => setCancelOpen(false)}
          onConfirm={() => {
            setCancelOpen(false);
            onCancel();
          }}
        />
      ) : null}
    </View>
  );
}

// Detay / Sohbet sekmeleri (yerel tasarım): ortada hap biçiminde iki parçalı seçim; seçili parça beyaz ve yaylanarak kayar
// (görsel düzenleyici ve Profil ile aynı dil). "Hareketi azalt" açıksa anında.
function DetailTabs({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  const reduced = useReducedMotion();
  const [position] = useState(() => new Animated.Value(0));
  const [width, setWidth] = useState(0);
  const target = tab === 'detail' ? 0 : 1;

  useEffect(() => {
    if (reduced) {
      position.setValue(target);
      return;
    }
    Animated.spring(position, { toValue: target, stiffness: 220, damping: 22, mass: 1, useNativeDriver: true }).start();
  }, [target, reduced, position]);

  const half = Math.max(0, (width - 8) / 2);

  return (
    <View style={styles.tabsWrap}>
      <View style={styles.tabs} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} accessibilityRole="tablist">
        <Animated.View
          pointerEvents="none"
          style={[
            styles.tabThumb,
            { width: half, transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, half] }) }] },
          ]}
        />
        {TABS.map((item) => {
          const selected = item.key === tab;
          return (
            <Pressable
              key={item.key}
              testID={`request-tab-${item.key}`}
              onPress={() => onChange(item.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={styles.tab}
            >
              <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const STEPS = ['Açıldı', 'Süreçte', 'Çözüldü'];

/**
 * Talebin nerede olduğu (yerel tasarım): Açıldı → Süreçte → Çözüldü. Adım talebin durumundan (request-groups.ts ile aynı
 * gruplama); iptal edilen talepte adımlar yerine tek satır. Durum rengi rozetle aynı.
 */
function StatusSteps({ status, label }: { status: string; label: string }) {
  const group = groupOf(status);
  const colors = requestStatusColors(status);
  if (group === null) {
    return (
      <GlassView variant="flat" radius={22} style={styles.stepsCancelled}>
        <Icon name="close" color={colors.color} size={16} />
        <Text style={styles.stepsCancelledText}>Bu talep iptal edildi.</Text>
      </GlassView>
    );
  }
  const reached = group === 'open' ? 0 : group === 'progress' ? 1 : 2;
  return (
    <GlassView variant="flat" radius={22} style={styles.steps}>
      <View style={styles.stepsRow} accessible accessibilityLabel={`Durum: ${label}, ${reached + 1}. adım / ${STEPS.length}`}>
        {STEPS.map((step, index) => {
          const done = index <= reached;
          const current = index === reached;
          return (
            <View key={step} style={styles.step}>
              <View style={styles.stepTrack}>
                <View style={[styles.stepLine, index === 0 && styles.invisible, { backgroundColor: done ? colors.color : 'rgba(33,33,33,0.1)' }]} />
                <View
                  style={[
                    styles.stepDot,
                    done ? { backgroundColor: colors.color, borderColor: colors.color } : null,
                    current ? { borderColor: colors.background, borderWidth: 4, width: 20, height: 20, borderRadius: 10 } : null,
                  ]}
                >
                  {done && !current ? <Icon name="check" color="#FFFFFF" size={9} bold /> : null}
                </View>
                <View
                  style={[
                    styles.stepLine,
                    index === STEPS.length - 1 && styles.invisible,
                    { backgroundColor: index < reached ? colors.color : 'rgba(33,33,33,0.1)' },
                  ]}
                />
              </View>
              <Text style={[styles.stepText, current && { color: colors.color, fontFamily: FONT.bold }, !done && styles.stepTextTodo]}>
                {current ? label : step}
              </Text>
            </View>
          );
        })}
      </View>
    </GlassView>
  );
}

function InfoCell({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={styles.infoCell}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, muted && styles.infoValueMuted]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, minHeight: 68 },
  back: { width: 44, zIndex: 1 },
  // Başlık ekranın tam ortasında; düğmeler üstüne binmesin diye iki yandan 60 boşluk.
  headerTitle: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 76 },
  headerChatTitle: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2, color: RENK.metin },
  headerSubtitle: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  headerRight: { marginLeft: 'auto', flexShrink: 0, zIndex: 1 },
  tabsWrap: { paddingHorizontal: 16, paddingBottom: 6 },
  tabs: { flexDirection: 'row', padding: 4, borderRadius: 22, backgroundColor: 'rgba(33,33,33,0.06)' },
  tabThumb: { position: 'absolute', top: 4, left: 4, bottom: 4, borderRadius: 18, backgroundColor: '#FFFFFF' },
  tab: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 18, color: RENK.ikincil },
  tabTextSelected: { fontFamily: FONT.bold, color: RENK.metin },
  content: { flex: 1 },
  pane: { flex: 1 },
  hidden: { display: 'none' },
  detailContent: { padding: 16, gap: 12 },
  card: { padding: 18, gap: 10 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  typeIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  typeText: { flex: 1, minWidth: 0, fontFamily: FONT.semibold, fontSize: 14, lineHeight: 18, color: RENK.ikincil },
  title: { fontFamily: FONT.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3, color: RENK.metin },
  description: { fontFamily: FONT.regular, fontSize: 16, lineHeight: 24, color: RENK.metin },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 0, rowGap: 14 },
  infoCell: { width: '50%', gap: 2, paddingRight: 8 },
  infoLabel: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  infoValue: { fontFamily: FONT.semibold, fontSize: 15, lineHeight: 21, color: RENK.metin },
  steps: { paddingVertical: 14, paddingHorizontal: 8 },
  stepsRow: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: 6 },
  stepTrack: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', height: 20 },
  stepLine: { flex: 1, height: 3, borderRadius: 2 },
  invisible: { opacity: 0 },
  stepDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(33,33,33,0.15)',
    backgroundColor: '#FFFFFF',
  },
  stepText: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 17, color: RENK.metin },
  stepTextTodo: { color: RENK.ikincil, fontFamily: FONT.medium },
  stepsCancelled: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14 },
  stepsCancelledText: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 18, color: RENK.ikincil },
  infoValueMuted: { fontFamily: FONT.regular, color: RENK.ikincil },
  chatContent: { padding: 16, flexGrow: 1 },
  composer: { paddingHorizontal: 12, paddingTop: 10, backgroundColor: 'rgba(255,255,255,0.85)', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: RENK.cizgi },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  notFoundTitle: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24, color: RENK.metin },
  notFoundDescription: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.ikincil, textAlign: 'center' },
});
