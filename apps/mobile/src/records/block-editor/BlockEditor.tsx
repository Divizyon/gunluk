import { useCameraPermissions } from 'expo-camera';
import { useFonts } from 'expo-font';
import { router } from 'expo-router';
import { Nunito_400Regular_Italic } from '@expo-google-fonts/nunito/400Regular_Italic';
import { Nunito_700Bold_Italic } from '@expo-google-fonts/nunito/700Bold_Italic';
import { useEffect, useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextInputSelectionChangeEvent,
  type TextStyle,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCameraAccess } from '../../camera/camera-access';
import CameraCapture, { type CapturedPhoto } from '../../camera/CameraCapture';
import CameraPermissionNotice from '../../camera/CameraPermissionNotice';
import CaptureReview from '../../camera/CaptureReview';
import { useImageLimits } from '../../camera/use-image-limits';
import { useReducedMotion } from '../../lib/use-reduced-motion';
import { useEntryImageUploads, type ExistingEntryImage } from '../../entry-images/use-entry-image-uploads';
import { RENK } from '../../giris/tema';
import { FONT } from '../../theme/fonts';
import Text from '../../ui/AppText';
import GlassButton from '../../ui/glass/GlassButton';
import GlassView from '../../ui/glass/GlassView';
import Icon from '../../ui/Icon';
import { showToast } from '../../ui/toast';
import { KIND_STYLES } from '../EntryKindBadge';
import { MONTHS, WEEKDAYS } from '../record-date';
import { kindHint } from '../record-hints';
import { kindLabel } from '../record-labels';
import { BODY_MAX_LENGTH, formatCount, hasContent, isNearLimit, type SaveFailure, type SaveResult } from '../record-rules';
import { kindGroupOf, PICKABLE_KINDS, type PickableKind, type RecordKind } from '../record-types';
import EditorImage from './EditorImage';
import FormatToolbar from './FormatToolbar';
import type { ImageFilter } from './image-filters';
import GainField from './GainField';
import { addGain } from '../../today/gains-store';
import { clearDraft, draftHasContent, saveDraft, type Draft, type DraftBlock } from './draft-store';
import ImageEditSheet, { type EditedImage } from './ImageEditSheet';
import { KIND_STEP } from './kind-step';
import KindStep from './KindStep';
import SavedCelebration from './SavedCelebration';
import {
  applyTextChange,
  commonMarks,
  EMPTY_TEXT,
  plainText,
  runs,
  setUnderline,
  toggleMark,
  type Marks,
  type RichText,
  type ToggleMark,
} from './rich-text';

/** Bir kayda eklenebilecek en çok görsel. Yerel prototip: canlı formda sınır veritabanındaki entry_max_images ayarıdır. */
export const MAX_IMAGES_PER_ENTRY = 10;

type TextBlock = { id: string; type: 'text'; value: RichText };
// uploadKey: düzenlemede görselin yükleme listesindeki anahtarı (useEntryImageUploads); kayda bu sırayla bağlanır.
type ImageBlock = {
  id: string;
  type: 'image';
  uri: string;
  width: number;
  height: number;
  uploadKey?: number;
  filter?: ImageFilter;
};
type Block = TextBlock | ImageBlock;

let nextId = 0;
const newId = () => `b${++nextId}`;
const textBlock = (value: RichText = EMPTY_TEXT): TextBlock => ({ id: newId(), type: 'text', value });

/** Örnek içerik ("..." menüsü): uzun dikey ve çok geniş yatay görsel dahil, yazı ve görseller iç içe. */
function sampleBlocks(): Block[] {
  const emphasised = plainText('Sabah ekip toplantısında ilk kez demo yaptım. ');
  const rest = plainText('Heyecanlıydım ama sorulara rahat cevap verdim.');
  const intro: RichText = {
    text: emphasised.text + rest.text,
    marks: [
      ...emphasised.marks.map((marks, index) => (index < 32 ? { ...marks, bold: true } : marks)),
      ...rest.marks.map((marks) => ({ ...marks, underline: RENK.turuncuKoyu })),
    ],
  };
  return [
    { id: newId(), type: 'text', value: intro },
    { id: newId(), type: 'image', uri: 'https://picsum.photos/id/1011/1080/1920', width: 1080, height: 1920 },
    textBlock(plainText('Öğleden sonra kampüste kısa bir yürüyüş yaptık; gökyüzü çok güzeldi.')),
    { id: newId(), type: 'image', uri: 'https://picsum.photos/id/1018/1800/600', width: 1800, height: 600 },
    textBlock(plainText('Yarın geri bildirimleri toparlayıp ekiple paylaşacağım.')),
  ];
}

function whenLabel(date: Date = new Date()): { weekday: string; dayMonth: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const pick = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const year = pick('year');
  const month = pick('month');
  const day = pick('day');
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    weekday: WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()],
    dayMonth: `${day} ${MONTHS[month - 1]}`,
    time: `${pad(pick('hour'))}:${pad(pick('minute'))}`,
  };
}

function runStyle(marks: Marks): TextStyle {
  const family = marks.bold
    ? marks.italic
      ? 'Nunito_700Bold_Italic'
      : FONT.bold
    : marks.italic
      ? 'Nunito_400Regular_Italic'
      : FONT.regular;
  const lines = [marks.underline ? 'underline' : null, marks.strike ? 'line-through' : null].filter(Boolean).join(' ');
  return {
    fontFamily: family,
    textDecorationLine: (lines || 'none') as TextStyle['textDecorationLine'],
    // Alt çizgi rengi iOS'ta uygulanır; Android çizgiyi yazı renginde çizer.
    textDecorationColor: marks.underline ?? undefined,
  };
}

/** Düzenleme modu: mevcut kayıt editörde açılır ve gerçekten kaydedilir (update_entry). */
export type BlockEditorEdit = {
  id: string;
  kind: RecordKind;
  body: string;
  images: ExistingEntryImage[];
  createdAt: string;
  onSave: (entry: { id: string; kind: RecordKind; body: string; imagePaths: string[] }) => Promise<SaveResult>;
};

const FAILURE_MESSAGES: Record<SaveFailure, string> = {
  offline: 'İnternet gitti ama yazdıkların duruyor. Bağlantı gelince tekrar dene.',
  rejected: 'Kayıt kaydedilemedi. Yazdığın metin silinmedi; biraz sonra tekrar dene.',
};

/**
 * Blok tabanlı kayıt editörü (yerel tasarım prototipi, Day One esinli): üstte tarih-saat, "..." ve kaydet; gövde kalın
 * başlık ve sıralı yazı/görsel bloklarından oluşur, yazının arasına görsel eklenip altında yazmaya devam edilir. Yazı
 * kalın, italik, renkli alt çizgi ve üstü çizili biçimlenebilir. En altta kayıt türü seçilir.
 * Kaydetmez: yazı-görsel sırası ve biçimler için veritabanında yer yok (divizyon-veri'de şema kararı gerekir).
 */
/** Taslaktaki blokları editör bloklarına çevirir (kimlikler yeniden verilir). */
function blocksFromDraft(draft: Draft): Block[] {
  const blocks = draft.blocks.map((block): Block => (block.type === 'text' ? textBlock(block.value) : { id: newId(), ...block }));
  return blocks.length > 0 ? blocks : [textBlock()];
}

function draftBlocksOf(blocks: readonly Block[]): DraftBlock[] {
  return blocks.map((block) =>
    block.type === 'text'
      ? { type: 'text', value: block.value }
      : { type: 'image', uri: block.uri, width: block.width, height: block.height, filter: block.filter },
  );
}

export default function BlockEditor({ edit, draft }: { edit?: BlockEditorEdit; draft?: Draft | null } = {}) {
  const insets = useSafeAreaInsets();
  const [fontsLoaded] = useFonts({ Nunito_400Regular_Italic, Nunito_700Bold_Italic });
  const [now] = useState(() => whenLabel(edit ? new Date(edit.createdAt) : new Date()));
  const [title, setTitle] = useState(draft?.title ?? '');
  const [gain, setGain] = useState(draft?.gain ?? '');
  // Düzenleme: görseller kaydın klasörüne yüklenir, kayda bağlı olanlar yüklenmiş başlar (RecordForm ile aynı kanca).
  // Yeni kayıt prototipinde liste boş kalır, hiçbir şey yüklenmez.
  const uploads = useEntryImageUploads(edit?.id ?? 'prototype', edit?.images);
  const { limits } = useImageLimits();
  const [blocks, setBlocks] = useState<Block[]>(() =>
    edit
      ? [
          textBlock(plainText(edit.body)),
          ...uploads.images.map(
            (image): ImageBlock => ({ id: newId(), type: 'image', uri: image.sourceUri, width: 0, height: 0, uploadKey: image.key }),
          ),
          ...(uploads.images.length > 0 ? [textBlock()] : []),
        ]
      : draft
        ? blocksFromDraft(draft)
        : [textBlock()],
  );
  // Ekranda üç tür (task 11): eski Anı / Öğrenme kayıtları gruplarının çipiyle seçili açılır.
  const initialKind = edit?.kind ?? draft?.kind ?? null;
  const [kind, setKind] = useState<RecordKind | null>(initialKind === null ? null : kindGroupOf(initialKind));
  // Yeni kayıt iki adımlı (task 12): önce tür, sonra yazma. Taslakta tür varsa doğrudan yazmaya açılır.
  const [step, setStep] = useState<'kind' | 'write'>(edit || initialKind !== null ? 'write' : 'kind');
  const [celebrating, setCelebrating] = useState(false);
  const [save, setSave] = useState<{ phase: 'idle' | 'saving' | 'saved' } | { phase: 'failed'; failure: SaveFailure }>({
    phase: 'idle',
  });
  const [kindWarning, setKindWarning] = useState(false);
  const kindScrollRef = useRef<ScrollViewInstance>(null);
  // Görsel düzenleyicide açık olan blok (kırp, döndür, filtre).
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kindScrolled, setKindScrolled] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  // Seçim yokken düğmeye basılırsa biçim sonraki yazılacak harflere uygulanır.
  const [typing, setTyping] = useState<Marks | null>(null);
  const [keyboard, setKeyboard] = useState(0);
  const inputs = useRef(new Map<string, TextInputInstance>());

  // Taslak (task 07): yeni kayıttan kaydetmeden çıkılınca (✕, geri hareketi) yazılanlar telefonda saklanır; boş çıkılırsa
  // taslak bırakılmaz. Kaydedince ya da taslak silinince `settled` açılır, çıkışta bir şey yazılmaz.
  const latest = useRef({ title, blocks, kind, gain });
  useEffect(() => {
    latest.current = { title, blocks, kind, gain };
  }, [title, blocks, kind, gain]);
  const settled = useRef(false);
  const isNew = !edit;
  useEffect(() => {
    if (!isNew) return;
    return () => {
      if (settled.current) return;
      const snapshot = { title: latest.current.title, blocks: draftBlocksOf(latest.current.blocks), gain: latest.current.gain };
      if (!draftHasContent(snapshot)) return;
      saveDraft({ ...snapshot, kind: latest.current.kind, savedAt: new Date().toISOString() })
        .then(() => showToast('Yazdıklarını sakladık; kaldığın yerden devam edersin.'))
        .catch((error: unknown) => console.error('Taslak saklanamadı', error));
    };
  }, [isNew]);
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (event) =>
      setKeyboard(event.endCoordinates.height),
    );
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // Düzenleme: kayda bağlı görsellerin boyutu bilinmez; oranı doğru çizmek için bir kez okunur.
  useEffect(() => {
    blocks.forEach((block) => {
      if (block.type !== 'image' || block.width > 0) return;
      Image.getSize(
        block.uri,
        (width, height) =>
          setBlocks((current) => current.map((item) => (item.id === block.id && item.type === 'image' ? { ...item, width, height } : item))),
        () => undefined,
      );
    });
    // Yalnız açılışta: sonradan eklenen görsellerin boyutu seçiciden gelir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Yeni açılan yazı bloğuna imleç taşınır (görsel eklendikten ya da blok bölündükten sonra).
  useEffect(() => {
    const id = pendingFocus.current;
    if (id === null) return;
    pendingFocus.current = null;
    inputs.current.get(id)?.focus();
  }, [blocks]);

  // Düzenlemede sınıra uymadığı için yükleme listesinden düşen görselin bloğu da görünmez.
  const uploadByKey = new Map(uploads.images.map((image) => [image.key, image] as const));
  const shown = edit ? blocks.filter((block) => block.type !== 'image' || (block.uploadKey !== undefined && uploadByKey.has(block.uploadKey))) : blocks;
  const maxImages = edit ? (limits?.maxImages ?? MAX_IMAGES_PER_ENTRY) : MAX_IMAGES_PER_ENTRY;
  const imageCount = shown.filter((block) => block.type === 'image').length;
  const focused = blocks.find((block): block is TextBlock => block.type === 'text' && block.id === focusedId) ?? null;
  const activeMarks = typing ?? (focused ? commonMarks(focused.value, selection.start, selection.end) : commonMarks(EMPTY_TEXT, 0, 0));

  const updateText = (id: string, change: (value: RichText) => RichText) =>
    setBlocks((current) => current.map((block) => (block.id === id && block.type === 'text' ? { ...block, value: change(block.value) } : block)));

  const toggle = (mark: ToggleMark) => {
    if (!focused) return;
    if (selection.start === selection.end) setTyping({ ...activeMarks, [mark]: !activeMarks[mark] });
    else updateText(focused.id, (value) => toggleMark(value, selection.start, selection.end, mark));
  };

  const underline = (color: string) => {
    if (!focused) return;
    if (selection.start === selection.end) setTyping({ ...activeMarks, underline: activeMarks.underline === color ? null : color });
    else updateText(focused.id, (value) => setUnderline(value, selection.start, selection.end, color));
  };

  // Fotoğraf yalnız kameradan çekilir; galeriden seçim yok (Sueda'nın 20 Aralık kararı: "fotoğraf çek olacak").
  const [, requestCameraPermission, getCameraPermission] = useCameraPermissions();
  const [camera, setCamera] = useState<'none' | 'camera' | 'notice'>('none');
  const [pendingPhoto, setPendingPhoto] = useState<CapturedPhoto | null>(null);
  const reducedMotion = useReducedMotion();

  const openCamera = async () => {
    if (maxImages - imageCount <= 0) return;
    if (edit && !limits) {
      showToast('Görsel ayarları okunamadı. Biraz sonra tekrar dene.');
      return;
    }
    try {
      let access = getCameraAccess(await getCameraPermission());
      if (access === 'requestable') access = getCameraAccess(await requestCameraPermission());
      setCamera(access === 'granted' ? 'camera' : 'notice');
    } catch (error) {
      console.error('Kamera açılamadı', error);
      showToast('Kamera açılamadı. Tekrar dener misin?');
    }
  };

  const closeCamera = () => {
    setPendingPhoto(null);
    setCamera('none');
  };

  // Çekilen fotoğraf imlecin olduğu yere girer: yazı imleçten bölünür, fotoğrafın altında kalan yazıyla yeni blok açılır.
  const addPhoto = (photo: CapturedPhoto) => {
    if (maxImages - imageCount <= 0) return;
    const images: ImageBlock[] = [
      {
        id: newId(),
        type: 'image',
        uri: photo.uri,
        width: photo.width,
        height: photo.height,
        // Düzenlemede fotoğraf eklenir eklenmez yüklenmeye başlar (küçültülür, JPG'ye çevrilir, konum verisi düşer).
        uploadKey: edit && limits ? uploads.add(photo.uri, limits) : undefined,
      },
    ];
    setEditingId(images[0].id);
    setBlocks((current) => {
      const at = focusedId ? current.findIndex((block) => block.id === focusedId) : -1;
      const target = at >= 0 ? current[at] : null;
      if (target && target.type === 'text') {
        const cut = selection.end;
        const before: TextBlock = { ...target, value: { text: target.value.text.slice(0, cut), marks: target.value.marks.slice(0, cut) } };
        const after = textBlock({ text: target.value.text.slice(cut), marks: target.value.marks.slice(cut) });
        pendingFocus.current = after.id;
        return [...current.slice(0, at), before, ...images, after, ...current.slice(at + 1)];
      }
      const after = textBlock();
      pendingFocus.current = after.id;
      return [...current, ...images, after];
    });
  };

  // Görsel kaldırılınca iki yanındaki yazı blokları birleşir.
  const removeImage = (id: string) => {
    const target = blocks.find((block) => block.id === id);
    if (edit && target?.type === 'image' && target.uploadKey !== undefined) uploads.remove(target.uploadKey);
    setBlocks((current) => {
      const at = current.findIndex((block) => block.id === id);
      const prev = current[at - 1];
      const next = current[at + 1];
      if (prev?.type === 'text' && next?.type === 'text') {
        const joiner = prev.value.text && next.value.text ? plainText('\n') : EMPTY_TEXT;
        const merged: TextBlock = {
          ...prev,
          value: {
            text: prev.value.text + joiner.text + next.value.text,
            marks: [...prev.value.marks, ...joiner.marks, ...next.value.marks],
          },
        };
        return [...current.slice(0, at - 1), merged, ...current.slice(at + 2)];
      }
      return current.filter((block) => block.id !== id);
    });
  };

  // Boş yazı bloğunda geri silme: üstteki görsel kaldırılır (blok birleşir).
  const onKeyPress = (block: TextBlock, event: TextInputKeyPressEvent) => {
    if (event.nativeEvent.key !== 'Backspace' || selection.start !== 0 || selection.end !== 0) return;
    const at = blocks.findIndex((item) => item.id === block.id);
    const prev = blocks[at - 1];
    if (prev?.type === 'image') removeImage(prev.id);
  };

  const onSelect = (block: TextBlock, event: TextInputSelectionChangeEvent) => {
    const next = event.nativeEvent.selection;
    // İmleç yazarken bir harf ilerler; başka yere dokunulunca bekleyen biçim bırakılır.
    if (next.start !== next.end || Math.abs(next.start - selection.start) > 1 || block.id !== focusedId) setTyping(null);
    setSelection(next);
  };

  const imageLimitReached = imageCount >= maxImages;
  const isEmpty = title === '' && gain === '' && blocks.every((block) => block.type === 'text' && block.value.text === '');
  // Görsellerin sırası (ekran okuyucu etiketi için).
  const imagePositions = new Map(
    shown.filter((block) => block.type === 'image').map((block, index) => [block.id, index + 1] as const),
  );

  // Düzenleme kaydı: yazı blokları tek metin olur, görseller editördeki sırayla bağlanır. Biçimler ve görsellerin
  // yazı arasındaki yeri kaydedilmez (veritabanında yeri yok). Kurallar RecordForm ile aynı.
  const body = shown
    .filter((block): block is TextBlock => block.type === 'text')
    .map((block) => block.value.text.trim())
    .filter(Boolean)
    .join('\n\n');
  const busy = save.phase === 'saving' || save.phase === 'saved';
  // Karakter sınırı (2.000) yeni kayıtta da düzenlemede de geçerli: sayaç yazdıkça güncellenir, sınırda uyarı çıkar.
  const overLimit = body.length > BODY_MAX_LENGTH;
  const saveDisabled = edit ? !hasContent(body) || overLimit || uploads.pending : overLimit;
  // Sert sınır: 2.001. karakter yazılamaz. Her yazı bloğunun maxLength'i kendi uzunluğu + kalan hak; boş bir blok yazılınca
  // kayıtta araya boş satır (2 karakter) gireceği için onun payı da düşülür. Yapıştırılan metin sığdığı kadar girer.
  const remaining = Math.max(0, BODY_MAX_LENGTH - body.length);
  const blockMaxLength = (text: string) => text.length + (hasContent(text) || body.length === 0 ? remaining : Math.max(0, remaining - 2));
  const atLimit = body.length >= BODY_MAX_LENGTH;
  const counterStyle = [styles.counter, atLimit ? styles.counterOver : isNearLimit(body.length) ? styles.counterNear : null];
  const counterLabel = `${formatCount(body.length)} / ${formatCount(BODY_MAX_LENGTH)}`;
  const counterA11y = `${body.length} karakter, en çok ${BODY_MAX_LENGTH}`;
  const submit = async () => {
    if (!edit) {
      if (kind === null) {
        setStep('kind');
        return;
      }
      if (overLimit) return;
      // Prototip kaydetmez; yine de "kaydedildi" sayılır: taslak silinir, kutlama görünür, editör kapanır.
      settled.current = true;
      Keyboard.dismiss();
      void clearDraft().catch((error: unknown) => console.error('Taslak silinemedi', error));
      // Günün kazanımları (task 10): prototipte kazanım telefonda saklanır, Bugün'de listelenir.
      if (gain.trim() !== '') {
        void addGain({ text: gain.trim(), kind }).catch((error: unknown) => console.error('Kazanım saklanamadı', error));
      }
      setCelebrating(true);
      return;
    }
    if (busy) return;
    if (kind === null) {
      setKindWarning(true);
      return;
    }
    if (saveDisabled) return;
    Keyboard.dismiss();
    setSave({ phase: 'saving' });
    const imagePaths = shown.flatMap((block) => {
      if (block.type !== 'image' || block.uploadKey === undefined) return [];
      const image = uploadByKey.get(block.uploadKey);
      return image && image.status === 'uploaded' ? [image.storagePath] : [];
    });
    const newPaths = imagePaths.filter((path) => !uploads.isExisting(path));
    uploads.markLinked(newPaths);
    // Grup değişmediyse kaydın veritabanındaki eski değeri korunur (memory → interaction'a sessizce dönmesin).
    const savedKind = kindGroupOf(edit.kind) === kind ? edit.kind : kind;
    const result = await edit.onSave({ id: edit.id, kind: savedKind, body, imagePaths });
    if (!result.ok) uploads.unmarkLinked(newPaths);
    setSave(result.ok ? { phase: 'saved' } : { phase: 'failed', failure: result.failure });
  };
  const failed = save.phase === 'failed';

  const editingBlock = blocks.find((block): block is ImageBlock => block.id === editingId && block.type === 'image') ?? null;
  // Düzenleyiciden dönen görsel bloğun yerine geçer. Düzenlemede eski yükleme kaldırılır, yeni dosya yüklenir.
  const applyEdit = (edited: EditedImage) => {
    const target = editingBlock;
    setEditingId(null);
    if (!target) return;
    const changedFile = edited.uri !== target.uri;
    let uploadKey = target.uploadKey;
    if (edit && changedFile && limits) {
      if (target.uploadKey !== undefined) uploads.remove(target.uploadKey);
      uploadKey = uploads.add(edited.uri, limits);
    }
    setBlocks((current) =>
      current.map((block) =>
        block.id === target.id && block.type === 'image'
          ? { ...block, uri: edited.uri, width: edited.width, height: edited.height, filter: edited.filter, uploadKey }
          : block,
      ),
    );
  };

  return (
    <View style={styles.root}>
      {/* Üst çubuk: kapat · tarih ve saat (başlık yerine kaydın zamanı) · kaydet. Üçü tek satırda, dengeli. */}
      <View style={styles.topBar}>
        <GlassButton
          testID="top-bar-back"
          variant="clear"
          height={44}
          accessibilityLabel="Kapat"
          onPress={() => router.back()}
          icon={<Icon name="close" color={RENK.metin} size={20} />}
          style={styles.round}
        />
        <View style={styles.when} accessible accessibilityRole="header" accessibilityLabel={`${edit ? 'Kaydı düzenle' : 'Yeni kayıt'}, ${now.dayMonth} ${now.weekday}, saat ${now.time}`}>
          <Text style={styles.dateLine} numberOfLines={1}>
            {now.dayMonth} <Text style={styles.weekday}>{now.weekday}</Text>
          </Text>
          <Text style={styles.timeLine}>{edit ? `${now.time} · Düzenleniyor` : now.time}</Text>
        </View>
        {!edit && step === 'kind' ? (
          <View style={styles.round} />
        ) : failed ? (
          <GlassButton testID="editor-save" height={44} label="Tekrar dene" onPress={() => void submit()} busy={busy} />
        ) : (
          <GlassButton
            testID="editor-save"
            height={44}
            accessibilityLabel="Kaydet"
            icon={<Icon name="check" color={RENK.turuncuUstu} size={20} bold />}
            onPress={() => void submit()}
            busy={busy}
            disabled={saveDisabled}
            style={styles.round}
          />
        )}
      </View>

      {!edit && step === 'kind' ? (
        <KindStep
          value={kind === null ? null : kindGroupOf(kind)}
          onPick={(picked: PickableKind) => {
            setKind(picked);
            setKindWarning(false);
            setStep('write');
          }}
        />
      ) : (
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: keyboard + 120 }]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {/* Tür seçimi açılır menü yerine yan yana çipler: seçenekler görünür, tek dokunuşla seçilir. */}
        {failed ? (
          <Text style={styles.failure} accessibilityRole="alert">
            {FAILURE_MESSAGES[save.failure]}
          </Text>
        ) : null}
        {!edit && kind !== null ? (
          // Yazma adımı (task 12): seçilen tür ve türe özel soru; "Değiştir" tür ekranına döner, yazılanlar kalır.
          <View style={styles.pickedKind}>
            <View style={styles.pickedRow}>
              <View style={[styles.pickedBadge, { backgroundColor: KIND_STYLES[kind].background }]}>
                <Icon name={KIND_STYLES[kind].icon} color={KIND_STYLES[kind].color} size={13} bold />
                <Text style={[styles.pickedLabel, { color: KIND_STYLES[kind].color }]}>{kindLabel(kind)}</Text>
              </View>
              <Pressable testID="editor-change-kind" onPress={() => setStep('kind')} accessibilityRole="button" hitSlop={10}>
                <Text style={styles.changeKind}>Değiştir</Text>
              </Pressable>
            </View>
            <Text style={styles.question}>{KIND_STEP[kindGroupOf(kind)].question}</Text>
          </View>
        ) : (
        <ScrollView
          ref={kindScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.kindScroll}
          contentContainerStyle={styles.kindRow}
          keyboardShouldPersistTaps="handled"
          accessibilityRole="radiogroup"
          accessibilityLabel="Kayıt türü"
        >
          {PICKABLE_KINDS.map((value) => {
            const tone = KIND_STYLES[value];
            const active = kind === value;
            return (
              <Pressable
                key={value}
                testID={`editor-kind-${value}`}
                onPress={() => {
                  setKind(active ? null : value);
                  setKindWarning(false);
                }}
                // Düzenlemede seçili tür ekranın dışında kalmasın: çip yerleşince sıra ona kayar (yalnız ilk açılışta).
                onLayout={(event) => {
                  if (!edit || kindScrolled || value !== kindGroupOf(edit.kind)) return;
                  setKindScrolled(true);
                  const x = Math.max(0, event.nativeEvent.layout.x - 20);
                  // Sıra ilk çizimde henüz kaydırılamaz; bir kare sonra kaydırılır.
                  requestAnimationFrame(() => kindScrollRef.current?.scrollTo({ x, animated: false }));
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                style={[styles.kindChip, active && { backgroundColor: tone.background, borderColor: tone.color }]}
              >
                <View style={[styles.kindIcon, { backgroundColor: active ? '#FFFFFF' : tone.background }]}>
                  <Icon name={tone.icon} color={tone.color} size={12} bold />
                </View>
                <Text style={[styles.kindText, active && { color: tone.color, fontFamily: FONT.bold }]}>{kindLabel(value)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        )}
        {kindWarning ? <Text style={styles.kindWarning}>Tür seç</Text> : null}

        {edit ? null : (
        <TextInput
          testID="editor-title"
          value={title}
          onChangeText={setTitle}
          placeholder="Başlık"
          placeholderTextColor="#B8BDC9"
          style={styles.title}
          multiline
          submitBehavior="blurAndSubmit"
          onSubmitEditing={() => {
            const first = blocks.find((block) => block.type === 'text');
            if (first) inputs.current.get(first.id)?.focus();
          }}
          onFocus={() => setFocusedId(null)}
        />
        )}

        {shown.map((block, index) => {
          if (block.type === 'image') {
            const upload = block.uploadKey !== undefined ? uploadByKey.get(block.uploadKey) : undefined;
            return (
              <EditorImage
                key={block.id}
                uri={block.uri}
                width={block.width}
                height={block.height}
                position={imagePositions.get(block.id) ?? 0}
                onRemove={() => removeImage(block.id)}
                status={upload?.status}
                progress={upload?.progress}
                onRetry={upload ? () => uploads.retry(upload.key) : undefined}
                filter={block.filter}
                onEdit={() => setEditingId(block.id)}
              />
            );
          }
          const isFirst = index === 0;
          return (
            <TextInput
              key={block.id}
              ref={(input) => {
                if (input) inputs.current.set(block.id, input);
                else inputs.current.delete(block.id);
              }}
              multiline
              scrollEnabled={false}
              maxLength={blockMaxLength(block.value.text)}
              placeholder={isFirst ? (kind ? kindHint(kind) : 'Bugün neler oldu?') : 'Yazmaya devam et…'}
              placeholderTextColor="#B8BDC9"
              style={[styles.body, !fontsLoaded && styles.bodyFallback]}
              onFocus={() => {
                setFocusedId(block.id);
                setTyping(null);
              }}
              onSelectionChange={(event) => onSelect(block, event)}
              onKeyPress={(event) => onKeyPress(block, event)}
              onChangeText={(next) => {
                updateText(block.id, (value) => applyTextChange(value, next, block.id === focusedId ? typing : null));
              }}
            >
              {runs(block.value).map((run, runIndex) => (
                <Text key={runIndex} style={runStyle(run.marks)}>
                  {run.text}
                </Text>
              ))}
            </TextInput>
          );
        })}

        {/* Yazarken sayaç klavyenin altında kalmasın diye biçim çubuğunun üstüne taşınır; burada yalnız yazı odakta değilken. */}
        {focused ? null : (
          <Text testID="editor-char-counter" accessibilityLabel={counterA11y} style={[counterStyle, styles.counterInline]}>
            {counterLabel}
          </Text>
        )}

        {/* Fotoğraf çekme yazının akışında: içeriğin sonunda; yazarken araç çubuğundan imlecin olduğu yere. */}
        <Pressable
          testID="editor-add-image"
          onPress={() => void openCamera()}
          disabled={imageLimitReached}
          accessibilityRole="button"
          accessibilityLabel={`Fotoğraf çek, ${imageCount} / ${maxImages}`}
          accessibilityState={{ disabled: imageLimitReached }}
          style={({ pressed }) => [styles.addInline, imageLimitReached && styles.disabled, pressed && styles.pressed]}
        >
          <View style={styles.addIcon}>
            <Icon name="camera" color={RENK.metin} size={18} />
          </View>
          <Text style={styles.addText}>{imageLimitReached ? 'Fotoğraf sınırına ulaştın' : 'Fotoğraf çek'}</Text>
          <Text style={styles.addCount}>
            {imageCount}/{maxImages}
          </Text>
        </Pressable>
        {/* Kazanım (task 13): yalnız yeni kayıtta; düzenlemede veritabanında yeri olmadığı için gösterilmez. */}
        {!edit && kind !== null ? (
          <GainField
            value={gain}
            onChange={setGain}
            emphasized={kindGroupOf(kind) === 'experience'}
            onFocus={() => setFocusedId(null)}
          />
        ) : null}
        {edit && uploads.notice ? <Text style={styles.notice}>{uploads.notice}</Text> : null}
        {/* Yazarken sınır aşılamaz; aşım yalnız blok bölünüp araya boş satır girince olabilir, o zaman Kaydet kapanır. */}
        {overLimit ? (
          <Text testID="editor-limit-warning" accessibilityLiveRegion="polite" style={styles.notice}>
            Metin en çok {formatCount(BODY_MAX_LENGTH)} karakter olabilir. {formatCount(body.length - BODY_MAX_LENGTH)} karakter
            fazla; kaydetmek için kısalt.
          </Text>
        ) : atLimit ? (
          <Text testID="editor-limit-warning" accessibilityLiveRegion="polite" style={styles.notice}>
            Metin en çok {formatCount(BODY_MAX_LENGTH)} karakter olabilir; sınıra ulaştın.
          </Text>
        ) : null}

        {isEmpty && !edit ? (
          // Yerel prototip: tasarımı denemek için örnek içerik.
          <Pressable
            testID="editor-sample"
            onPress={() => {
              setTitle('İlk demo günü');
              setBlocks(sampleBlocks());
              setKind('experience');
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.sample, pressed && styles.pressed]}
          >
            <Text style={styles.sampleText}>Örnek içerikle dene</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      )}

      {focused ? (
        <View style={[styles.toolbar, { bottom: keyboard > 0 ? keyboard + 8 : insets.bottom + 12 }]} pointerEvents="box-none">
          {/* Yazarken görünen sayaç: çubuğun üstünde sağda küçük cam hap; sınır aşılınca fazlası da yazılır. */}
          <GlassView variant="clear" radius={12} style={styles.counterChip}>
            <Text testID="editor-char-counter" accessibilityLabel={counterA11y} accessibilityLiveRegion="polite" style={counterStyle}>
              {counterLabel}
              {overLimit ? ` · ${formatCount(body.length - BODY_MAX_LENGTH)} fazla` : atLimit ? ' · sınıra ulaştın' : ''}
            </Text>
          </GlassView>
          <FormatToolbar
            marks={activeMarks}
            onToggle={toggle}
            onUnderline={underline}
            imageDisabled={imageLimitReached}
            imageCount={imageCount}
            imageLimit={maxImages}
            onAddImage={() => void openCamera()}
            onDone={() => {
              Keyboard.dismiss();
              setFocusedId(null);
            }}
          />
        </View>
      ) : null}
      <ImageEditSheet
        image={
          editingBlock
            ? { uri: editingBlock.uri, width: editingBlock.width, height: editingBlock.height, filter: editingBlock.filter ?? 'none' }
            : null
        }
        // Filtre dosyaya işlenmez; gerçekten kaydeden düzenlemede kayda gitmeyeceği için kapalı.
        allowFilters={!edit}
        onCancel={() => setEditingId(null)}
        onDone={applyEdit}
      />
      <Modal visible={camera !== 'none'} animationType={reducedMotion ? 'fade' : 'slide'} presentationStyle="fullScreen" onRequestClose={closeCamera}>
        <SafeAreaProvider>
          {camera === 'camera' ? (
            <View style={styles.cameraRoot}>
              <CameraCapture onCapture={setPendingPhoto} onClose={closeCamera} paused={pendingPhoto !== null} />
              {pendingPhoto ? (
                <CaptureReview
                  photo={pendingPhoto}
                  onRetake={() => setPendingPhoto(null)}
                  onUse={() => {
                    addPhoto(pendingPhoto);
                    closeCamera();
                  }}
                />
              ) : null}
            </View>
          ) : camera === 'notice' ? (
            <CameraPermissionNotice onDismiss={closeCamera} />
          ) : null}
        </SafeAreaProvider>
      </Modal>
      {celebrating ? <SavedCelebration onDone={() => router.back()} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cameraRoot: { flex: 1 },
  root: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  round: { width: 44 },
  when: { flex: 1, alignItems: 'center' },
  dateLine: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  weekday: { fontFamily: FONT.medium, color: RENK.ikincil },
  timeLine: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  kindScroll: { marginHorizontal: -20, flexGrow: 0 },
  kindRow: { paddingHorizontal: 20, gap: 8 },
  kindChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 36,
    paddingLeft: 5,
    paddingRight: 13,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(33,33,33,0.08)',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  kindIcon: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  kindText: { fontFamily: FONT.semibold, fontSize: 14, color: RENK.metin },
  title: { fontFamily: FONT.bold, fontSize: 28, lineHeight: 34, color: RENK.metin, padding: 0 },
  body: { fontFamily: FONT.regular, fontSize: 18, lineHeight: 28, color: '#3A3F47', padding: 0, minHeight: 28 },
  bodyFallback: { opacity: 0.99 },
  addInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    marginTop: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#D3D7DF',
  },
  addIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: RENK.bgMuted },
  addText: { flex: 1, fontFamily: FONT.semibold, fontSize: 15, lineHeight: 20, color: RENK.metin },
  addCount: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  failure: { fontFamily: FONT.medium, fontSize: 14, lineHeight: 20, color: RENK.hata },
  kindWarning: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: RENK.hata, marginTop: -6 },
  pickedKind: { gap: 8 },
  pickedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pickedBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingVertical: 6, paddingLeft: 10, paddingRight: 12 },
  pickedLabel: { fontFamily: FONT.bold, fontSize: 13 },
  changeKind: { fontFamily: FONT.semibold, fontSize: 14, color: RENK.turuncuKoyu },
  question: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3, color: RENK.metin },
  counter: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
  counterInline: { alignSelf: 'flex-end', marginTop: -6 },
  counterChip: { alignSelf: 'flex-end', marginBottom: 8, paddingHorizontal: 10, paddingVertical: 4 },
  counterNear: { color: RENK.turuncuKoyu },
  counterOver: { fontFamily: FONT.bold, color: RENK.hata },
  notice: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.hata },
  sample: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  sampleText: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 18, color: RENK.baglanti },
  toolbar: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.6 },
});
