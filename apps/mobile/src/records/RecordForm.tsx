import { useEffect, useState } from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { uuid } from 'expo-modules-core';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnaButon } from '../giris/GirisBilesenleri';
import EntryImagesField from '../entry-images/EntryImagesField';
import { useEntryImageUploads } from '../entry-images/use-entry-image-uploads';
import { RENK } from '../giris/tema';
import EntryKindSelector from './EntryKindSelector';
import { formatToday } from './record-date';
import { kindHint } from './record-hints';
import type { EntryKind } from './record-kinds';
import { BODY_MAX_LENGTH, canSave, formatCount, isNearLimit } from './record-rules';
import { useToday } from './use-today';

type RecordFormProps = {
  /**
   * Kaydetme akışı ayrı task'ta (22 · GNL-1.1-T3); verilmezse "Kaydet" bir şey yapmaz.
   * Tarih gönderilmez: entry_date'i veritabanı İstanbul'daki bugün olarak doldurur (11 · GNL-1.2-T3).
   */
  onSave?: (record: { kind: EntryKind; body: string }) => void;
};

const HINT = 'Ne üzerinde çalıştın, nereye kadar geldin?';

export default function RecordForm({ onSave }: RecordFormProps) {
  // Tür ve metin ayrı durumlardır: tür değişince yazılan metin korunur (GNL-1.3-T2 · AC4).
  const [kind, setKind] = useState<EntryKind | null>(null);
  const [body, setBody] = useState('');
  const [focused, setFocused] = useState(false);
  // Kaydın kimliği form açılınca üretilir: görseller kayıttan önce bu kimliğin klasörüne yüklenir ve kayıt
  // aynı kimlikle eklenir (GNL-1.5-T4; kaydetme ve kayda bağlama 25'te).
  const [entryId] = useState(() => uuid.v4());
  const uploads = useEntryImageUploads(entryId);
  // Tür seçilmeden ve yükleme sürerken "Kaydet" bekler; görsel isteğe bağlıdır.
  const saveDisabled = !canSave(body, kind) || uploads.pending;
  const todayLabel = formatToday(useToday());
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // 33 · GNL-1.4-T2: seçili türün ipucu cümlesi metin alanında soluk ipucu (placeholder) olarak görünür (AC1).
  // Değer değil placeholder olduğu için yazmaya başlayınca kaybolur (AC2) ve kayda girmez (AC3); tür değişince
  // cümle de değişir (AC4). Cümleler PO onaylı, record-hints.ts'te (39 · GNL-1.4-T1). Tür seçilmemişse ipucu yok.
  const placeholder = kind === null ? undefined : kindHint(kind);

  // Alan odaklıyken ya da doluyken 2 px koyu kenarlık, boşken 1 px belirgin kenarlık (tasarım sistemi §5.2).
  const emphasized = focused || body.length > 0;

  // Klavye yüksekliğini kendimiz okuruz (KeyboardAvoidingView konum hesabı bu ekranda şaştı).
  // Ekran alt kenara kadar uzandığı için Kaydet butonu klavyenin hemen üstüne bu yükseklikle oturur.
  // Android'de pencere klavyeyle zaten yeniden boyutlanır; orada ek boşluk verilmez.
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const showSub = Keyboard.addListener('keyboardWillShow', (event) =>
      setKeyboardHeight(event.endCoordinates.height),
    );
    const hideSub = Keyboard.addListener('keyboardWillHide', () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const footerBottom = keyboardHeight > 0 ? keyboardHeight + 16 : insets.bottom + 16;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Bölümler arası 24: içerik aralığı (8) + 16. */}
        <View style={styles.kindSection}>
          <EntryKindSelector value={kind} onChange={setKind} />
        </View>

        <Text style={styles.label}>Metin</Text>
        <TextInput
          testID="record-body"
          accessibilityLabel="Metin"
          accessibilityHint={HINT}
          style={[styles.bodyInput, emphasized && styles.bodyInputActive]}
          value={body}
          onChangeText={setBody}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={RENK.ikincil}
          multiline
          textAlignVertical="top"
          maxLength={BODY_MAX_LENGTH}
        />
        <View style={styles.helperRow}>
          <Text style={styles.hint}>İpucu: {HINT}</Text>
          <Text
            testID="char-counter"
            style={[styles.counter, isNearLimit(body.length) && styles.counterNearLimit]}
          >
            {formatCount(body.length)} / {formatCount(BODY_MAX_LENGTH)}
          </Text>
        </View>

        {/* Tarih seçilmez, yalnızca bugün gösterilir; seçici ya da düzenlenebilir alan yok (11 · GNL-1.2-T3). */}
        <View
          testID="entry-date"
          accessible
          accessibilityLabel={`Tarih: ${todayLabel}`}
          style={styles.dateRow}
        >
          <Text style={styles.label}>Tarih</Text>
          <Text style={styles.dateValue}>{todayLabel}</Text>
        </View>

        <EntryImagesField uploads={uploads} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: footerBottom }]}>
        <AnaButon
          baslik="Kaydet"
          pasif={saveDisabled}
          onPress={() => {
            if (kind !== null) onSave?.({ kind, body });
          }}
        />
      </View>
    </View>
  );
}

// Ölçüler tasarım sisteminden: form ekranı kenarı 24, etiket–alan arası 8, alan yarıçapı 8,
// etiket 14/700, gövde 15/22, yardımcı metin 13/600.
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: RENK.zemin },
  content: { padding: 24, gap: 8 },
  kindSection: { marginBottom: 16 },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: RENK.metin,
  },
  // Kenarlık 1 → 2 px olurken içerik kaymasın diye iç boşluk 1 px azalır.
  // Tasarımdaki başlangıç yüksekliği 92; metin uzadıkça alan büyür.
  bodyInput: {
    minHeight: 92,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    borderRadius: 8,
    backgroundColor: RENK.yuzey,
    color: RENK.metin,
    padding: 15,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyInputActive: {
    borderWidth: 2,
    borderColor: RENK.metin,
    padding: 14,
  },
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  hint: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: RENK.ikincil,
  },
  counter: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: RENK.ikincil,
    fontVariant: ['tabular-nums'],
  },
  counterNearLimit: { color: RENK.hata },
  // Bölümler arası 24: içerik aralığı (8) + 16.
  dateRow: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateValue: {
    fontSize: 15,
    lineHeight: 22,
    color: RENK.metin,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: RENK.kenar,
  },
});
