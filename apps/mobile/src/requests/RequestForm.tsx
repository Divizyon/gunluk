import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { uuid } from 'expo-modules-core';

import type { PickedAttachment } from './attachments/attachment-types';
import AttachmentPicker from './attachments/AttachmentPicker';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, type Audience } from './audience';
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH, type RequestType } from './request-types';
import type { SubmitFailure, SubmitResult } from './submit/submit-request';

export type NewRequest = {
  // Form açılınca bir kez üretilir, her denemede aynı gider: aynı talep iki kez oluşmaz (GNL-2.1-T6 · AC5).
  clientRequestId: string;
  typeId: string;
  subtypeId: string | null;
  title: string;
  description: string;
  audience: Audience;
  attachments: PickedAttachment[];
};

type Props = {
  // Tür ve alt tür listesi tablodan okunup verilir (request-types-query.ts).
  types: RequestType[];
  // Talebi gönderir ve sonucu döner (GNL-2.1-T6). Başarıda "Talebiniz iletildi" görünür; hatada alanlar ve
  // ekler formda kalır, "Tekrar dene" aynı talebi yeniden gönderir.
  onSubmit: (request: NewRequest) => Promise<SubmitResult>;
  // Başarı ekranındaki "Taleplerim'e dön" düğmesi.
  onDone: () => void;
};

// Hata metni: ne oldu + ne yapmalı; teknik terim yok.
const FAILURE_MESSAGES: Record<SubmitFailure, string> = {
  offline: 'Bağlantı yok. Yazdıkların ve eklerin silinmedi; bağlantın gelince tekrar dene.',
  rejected: 'Talep gönderilemedi. Yazdıkların ve eklerin silinmedi; biraz sonra tekrar dene.',
};

type SendState =
  | { phase: 'idle' }
  | { phase: 'sending' }
  | { phase: 'failed'; failure: SubmitFailure }
  | { phase: 'sent'; trackingNo: string };

export default function RequestForm({ types, onSubmit, onDone }: Props) {
  const [clientRequestId] = useState(() => uuid.v4());
  const [send, setSend] = useState<SendState>({ phase: 'idle' });
  const [typeId, setTypeId] = useState<string | null>(null);
  const [subtypeId, setSubtypeId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState<Audience>(DEFAULT_AUDIENCE);
  const [attachments, setAttachments] = useState<PickedAttachment[]>([]);

  const selectedType = types.find((type) => type.id === typeId);
  const subtypes = selectedType?.subtypes ?? [];

  const typeMissing = typeId === null;
  const titleMissing = title.trim().length === 0;
  const descriptionMissing = description.trim().length === 0;
  const sending = send.phase === 'sending';
  const canSubmit = !typeMissing && !titleMissing && !descriptionMissing && !sending;

  function selectType(newTypeId: string) {
    setTypeId(newTypeId);
    // Tür değişince eski türün alt türü geçersiz olur.
    setSubtypeId(null);
  }

  async function submit() {
    if (!canSubmit || typeId === null) return;
    setSend({ phase: 'sending' });
    const result = await onSubmit({
      clientRequestId,
      typeId,
      subtypeId,
      title: title.trim(),
      description: description.trim(),
      audience,
      attachments,
    });
    setSend(result.ok ? { phase: 'sent', trackingNo: result.trackingNo } : { phase: 'failed', failure: result.failure });
  }

  if (send.phase === 'sent') {
    return (
      <View style={styles.sent} testID="request-sent">
        <Text style={styles.sentTitle} accessibilityRole="header">
          Talebiniz iletildi
        </Text>
        <Text style={styles.sentText}>Takip numarası</Text>
        <Text style={styles.trackingNo} selectable testID="tracking-no">
          {send.trackingNo}
        </Text>
        <Pressable style={styles.submit} onPress={onDone} accessibilityRole="button">
          <Text style={styles.submitText}>{"Taleplerim'e dön"}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Yeni talep</Text>

      <FieldLabel label="Tür" missing={typeMissing} />
      <View style={styles.options}>
        {types.map((type) => (
          <Option
            key={type.id}
            label={type.name}
            selected={type.id === typeId}
            onPress={() => selectType(type.id)}
          />
        ))}
      </View>

      {subtypes.length > 0 && (
        <>
          <FieldLabel label="Alt tür (isteğe bağlı)" missing={false} />
          <View style={styles.options}>
            {subtypes.map((subtype) => (
              <Option
                key={subtype.id}
                label={subtype.name}
                selected={subtype.id === subtypeId}
                // Seçili alt türe tekrar basınca seçim kalkar; alt tür zorunlu değil.
                onPress={() => setSubtypeId(subtype.id === subtypeId ? null : subtype.id)}
              />
            ))}
          </View>
        </>
      )}

      <FieldLabel label="Başlık" missing={titleMissing} />
      <TextInput
        style={[styles.input, titleMissing && styles.inputMissing]}
        value={title}
        onChangeText={setTitle}
        maxLength={TITLE_MAX_LENGTH}
        placeholder="Kısaca ne istiyorsun?"
        accessibilityLabel="Başlık"
      />
      <Text style={styles.counter}>
        {title.length}/{TITLE_MAX_LENGTH}
      </Text>

      <FieldLabel label="Açıklama" missing={descriptionMissing} />
      <TextInput
        style={[styles.input, styles.multiline, descriptionMissing && styles.inputMissing]}
        value={description}
        onChangeText={setDescription}
        maxLength={DESCRIPTION_MAX_LENGTH}
        placeholder="Ayrıntıları yaz"
        multiline
        textAlignVertical="top"
        accessibilityLabel="Açıklama"
      />
      <Text style={styles.counter}>
        {description.length}/{DESCRIPTION_MAX_LENGTH}
      </Text>

      <FieldLabel label="Kim görebilir?" missing={false} />
      {AUDIENCE_OPTIONS.map((option) => (
        <Pressable
          key={option.value}
          style={[styles.audience, option.value === audience && styles.optionSelected]}
          onPress={() => setAudience(option.value)}
          accessibilityRole="radio"
          accessibilityState={{ selected: option.value === audience }}
        >
          <Text style={styles.audienceLabel}>{option.label}</Text>
          <Text style={styles.audienceDescription}>{option.description}</Text>
        </Pressable>
      ))}

      <AttachmentPicker value={attachments} onChange={setAttachments} />

      {send.phase === 'failed' && (
        <View style={styles.failure} testID="submit-error" accessibilityRole="alert">
          <Text style={styles.failureText}>{FAILURE_MESSAGES[send.failure]}</Text>
        </View>
      )}

      <Pressable
        style={[styles.submit, !canSubmit && styles.submitDisabled]}
        onPress={() => void submit()}
        disabled={!canSubmit}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSubmit, busy: sending }}
      >
        <Text style={styles.submitText}>
          {sending ? 'Gönderiliyor…' : send.phase === 'failed' ? 'Tekrar dene' : 'Gönder'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function FieldLabel({ label, missing }: { label: string; missing: boolean }) {
  return (
    <View style={styles.fieldLabel}>
      <Text style={styles.label}>{label}</Text>
      {missing && <Text style={styles.missingText}>Zorunlu alan</Text>}
    </View>
  );
}

function Option({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.option, selected && styles.optionSelected]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <Text>{label}</Text>
    </Pressable>
  );
}

const RED = '#c62828';
const BLUE = '#1565c0';

// Dokunma alanı en az 44 px (erişilebilirlik; giriş ekranında da aynı kural, #46).
const MIN_TOUCH_SIZE = 44;

const styles = StyleSheet.create({
  container: { padding: 16, gap: 6 },
  sent: { flex: 1, justifyContent: 'center', padding: 24, gap: 8 },
  sentTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  sentText: { fontSize: 15, textAlign: 'center' },
  trackingNo: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  failure: { borderWidth: 1, borderColor: RED, borderRadius: 8, padding: 12, marginTop: 8 },
  failureText: { fontSize: 14, color: RED },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  fieldLabel: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  label: { fontSize: 15, fontWeight: '600' },
  missingText: { fontSize: 13, color: RED },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  optionSelected: { borderColor: BLUE, backgroundColor: '#e3f2fd' },
  input: {
    minHeight: MIN_TOUCH_SIZE,
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
  },
  inputMissing: { borderColor: RED },
  multiline: { minHeight: 120 },
  counter: { alignSelf: 'flex-end', fontSize: 12, color: '#666' },
  audience: {
    minHeight: MIN_TOUCH_SIZE,
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    padding: 10,
    gap: 2,
  },
  audienceLabel: { fontSize: 15, fontWeight: '600' },
  audienceDescription: { fontSize: 13, color: '#555' },
  submit: {
    minHeight: MIN_TOUCH_SIZE,
    marginTop: 20,
    backgroundColor: BLUE,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitDisabled: { backgroundColor: '#9e9e9e' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
