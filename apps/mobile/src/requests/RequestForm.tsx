import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { uuid } from 'expo-modules-core';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassButton from '../ui/glass/GlassButton';
import GlassField from '../ui/glass/GlassField';
import GlassMenu, { type GlassMenuOption } from '../ui/glass/GlassMenu';
import Icon from '../ui/Icon';
import ScreenTopBar from '../ui/ScreenTopBar';
import type { PickedAttachment } from './attachments/attachment-types';
import AttachmentPicker from './attachments/AttachmentPicker';
import ExistingAttachmentsEditor from './attachments/ExistingAttachmentsEditor';
import type { RequestAttachment } from './attachments/request-attachments-query';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, type Audience } from './audience';
import {
  EMPTY_PROJECT_PROPOSAL,
  isProjectProposal,
  isProjectProposalComplete,
  PROJECT_PROPOSAL_FIELDS,
  PROJECT_PROPOSAL_MAX_LENGTH,
  projectProposalToSend,
  trimProjectProposal,
  type ProjectProposal,
} from './project-proposal';
import { requestTypeColors } from './request-badge-colors';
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
  // Yalnız "Proje önerisi" türünde dolu; diğer türlerde her zaman null (GNL-2.3-T2).
  projectProposal: ProjectProposal | null;
  attachments: PickedAttachment[];
};

/** Düzenlemede değişebilen alanlar (GNL-2.4-T2). Tür ve "Kim görebilir" değiştirilemez (GNL-2.4-T1). */
export type RequestEdit = {
  title: string;
  description: string;
  // Proje önerisinin dört alanı (AC4); talep proje önerisi değilse null ve form alanları göstermez.
  projectProposal: ProjectProposal | null;
  // Ekler (AC1): talepte kalan mevcut ekler ve formda yeni seçilenler. Kaldırılanlar başlangıçtakilerle farktır.
  attachments: RequestAttachment[];
  newAttachments: PickedAttachment[];
};

type Props =
  | {
      mode?: 'create';
      // Tür ve alt tür listesi tablodan okunup verilir (request-types-query.ts).
      types: RequestType[];
      // Talebi gönderir ve sonucu döner (GNL-2.1-T6). Başarıda "Talebiniz iletildi" görünür; hatada alanlar ve
      // ekler formda kalır, "Tekrar dene" aynı talebi yeniden gönderir.
      onSubmit: (request: NewRequest) => Promise<SubmitResult>;
      // Başarı ekranındaki "Taleplerim'e dön" düğmesi.
      onDone: () => void;
      // Sol üstteki kapat düğmesi.
      onBack: () => void;
    }
  | {
      // 19 · GNL-2.4-T2 · Düzenleme: form talebin mevcut başlığı, açıklaması ve (proje önerisiyse) dört proje
      // alanıyla açılır. Tür, alt tür ve "Kim görebilir" değiştirilemediği için gösterilmez. Mevcut ekler
      // kaldırılabilir, yeni ek eklenebilir (AC1); sayı sınırı mevcut ve yeni eklerin toplamına uygulanır.
      mode: 'edit';
      initial: RequestEdit;
      onSave: (changes: RequestEdit) => void;
      // Kaydetme sürerken "Kaydet" pasif olur; iki kez basılamaz.
      saving?: boolean;
      onBack: () => void;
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

// "Alt tür seçme" seçeneğinin değeri: alt tür zorunlu değil, seçim geri alınabilir.
const NO_SUBTYPE = '';

export default function RequestForm(props: Props) {
  const insets = useSafeAreaInsets();
  const editing = props.mode === 'edit';
  const types = props.mode === 'edit' ? [] : props.types;
  const [clientRequestId] = useState(() => uuid.v4());
  const [send, setSend] = useState<SendState>({ phase: 'idle' });
  const [typeId, setTypeId] = useState<string | null>(null);
  const [subtypeId, setSubtypeId] = useState<string | null>(null);
  const [title, setTitle] = useState(props.mode === 'edit' ? props.initial.title : '');
  const [description, setDescription] = useState(props.mode === 'edit' ? props.initial.description : '');
  const [audience, setAudience] = useState<Audience>(DEFAULT_AUDIENCE);
  // Tür değişince yazılanlar silinmez; kullanıcı geri dönerse kaybolmaz. Ama yalnız proje önerisinde
  // görünür ve gönderilir (projectProposalToSend).
  const [proposal, setProposal] = useState<ProjectProposal>(
    props.mode === 'edit' && props.initial.projectProposal ? props.initial.projectProposal : EMPTY_PROJECT_PROPOSAL,
  );
  const [attachments, setAttachments] = useState<PickedAttachment[]>([]);
  // Düzenleme: talepte kalan mevcut ekler (Kaldır yalnız formdan çıkarır; talepten çıkması Kaydet ile).
  const [keptAttachments, setKeptAttachments] = useState<RequestAttachment[]>(
    props.mode === 'edit' ? props.initial.attachments : [],
  );
  // "Zorunlu alan" uyarısı alana ilk dokunup çıkınca görünür; boş açılan form kırmızı başlamaz.
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());

  const selectedType = types.find((type) => type.id === typeId);
  const subtypes = selectedType?.subtypes ?? [];

  const typeMissing = typeId === null;
  const titleMissing = title.trim().length === 0;
  const descriptionMissing = description.trim().length === 0;
  const sending = send.phase === 'sending';
  // Düzenlemede tür listesi gelmez (tür değiştirilemez); talebin proje önerisi olup olmadığını mevcut proje
  // alanları söyler (detay sorgusu yalnız proje önerisinde doldurur). Yeni talepte seçilen türün koduna bakılır.
  const isProposal =
    props.mode === 'edit' ? props.initial.projectProposal !== null : isProjectProposal(selectedType?.code);
  const proposalMissing = isProposal && !isProjectProposalComplete(proposal);
  // Düzenlemede tür zaten seçilidir; "Kaydet" yalnız bir şey değişince açılır.
  const changed =
    props.mode === 'edit' &&
    (title.trim() !== props.initial.title ||
      description.trim() !== props.initial.description ||
      keptAttachments.length !== props.initial.attachments.length ||
      attachments.length > 0 ||
      (props.initial.projectProposal !== null &&
        PROJECT_PROPOSAL_FIELDS.some(
          (field) => proposal[field.key].trim() !== props.initial.projectProposal?.[field.key],
        )));
  const saving = props.mode === 'edit' && props.saving === true;
  const canSubmit = editing
    ? !titleMissing && !descriptionMissing && !proposalMissing && changed && !saving
    : !typeMissing && !titleMissing && !descriptionMissing && !proposalMissing && !sending;

  function touch(key: string) {
    setTouched((previous) => (previous.has(key) ? previous : new Set(previous).add(key)));
  }

  function setProposalField(field: keyof ProjectProposal, value: string) {
    setProposal((previous) => ({ ...previous, [field]: value }));
  }

  function selectType(newTypeId: string) {
    setTypeId(newTypeId);
    // Tür değişince eski türün alt türü geçersiz olur.
    setSubtypeId(null);
  }

  async function submit() {
    if (!canSubmit) return;
    if (props.mode === 'edit') {
      props.onSave({
        title: title.trim(),
        description: description.trim(),
        projectProposal: isProposal ? trimProjectProposal(proposal) : null,
        attachments: keptAttachments,
        newAttachments: attachments,
      });
      return;
    }
    if (typeId === null) return;
    setSend({ phase: 'sending' });
    const result = await props.onSubmit({
      clientRequestId,
      typeId,
      subtypeId,
      title: title.trim(),
      description: description.trim(),
      audience,
      projectProposal: projectProposalToSend(selectedType?.code, proposal),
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
        <GlassButton
          label="Taleplerim'e dön"
          height={52}
          onPress={props.mode === 'edit' ? () => undefined : props.onDone}
        />
      </View>
    );
  }

  const typeOptions: GlassMenuOption<string>[] = types.map((type) => {
    const colors = requestTypeColors(type.name);
    return {
      value: type.id,
      label: type.name,
      iconBackground: colors.background,
      icon: <Icon name="requests" color={colors.color} size={16} bold />,
    };
  });
  const subtypeOptions: GlassMenuOption<string>[] = [
    { value: NO_SUBTYPE, label: 'Alt tür seçme' },
    ...subtypes.map((subtype) => ({ value: subtype.id, label: subtype.name })),
  ];
  const submitLabel = editing ? 'Kaydet' : send.phase === 'failed' ? 'Tekrar dene' : 'Talebi oluştur';

  return (
    <View style={styles.screen}>
      <ScreenTopBar
        title={editing ? 'Talebi düzenle' : 'Yeni talep'}
        backLabel={editing ? 'Vazgeç' : 'Kapat'}
        onBack={saving ? () => undefined : props.onBack}
        right={
          <GlassButton
            testID="request-submit"
            label={submitLabel}
            height={48}
            disabled={!canSubmit}
            busy={sending || saving}
            onPress={() => void submit()}
            icon={<Icon name="check" color={RENK.turuncuUstu} size={20} bold />}
          />
        }
      />
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        {!editing && (
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Tür</Text>
              {typeMissing && <Text style={styles.missingText}>Zorunlu alan</Text>}
            </View>
            <GlassMenu
              variant="field"
              testID="request-type-menu-button"
              menuTestID="request-type-menu"
              accessibilityLabel="Tür"
              placeholder="Tür seç"
              options={typeOptions}
              value={typeId}
              onChange={selectType}
              dotColor={selectedType ? requestTypeColors(selectedType.name).color : undefined}
            />
          </View>
        )}

        {subtypes.length > 0 && (
          <View style={styles.field}>
            <Text style={styles.label}>Alt tür (isteğe bağlı)</Text>
            <GlassMenu
              variant="field"
              accessibilityLabel="Alt tür"
              menuTestID="request-subtype-menu"
              placeholder="Alt tür seç"
              options={subtypeOptions}
              value={subtypeId ?? NO_SUBTYPE}
              // Alt tür zorunlu değil: "Alt tür seçme" seçimi kaldırır.
              onChange={(next) => setSubtypeId(next === NO_SUBTYPE ? null : next)}
            />
          </View>
        )}

        <GlassField
          label="Başlık"
          value={title}
          onChangeText={setTitle}
          onBlur={() => touch('title')}
          maxLength={TITLE_MAX_LENGTH}
          placeholder="Kısaca ne lazım?"
          hint={`${title.length} / ${TITLE_MAX_LENGTH}`}
          error={titleMissing && touched.has('title') ? 'Zorunlu alan' : null}
        />

        <GlassField
          label="Açıklama"
          value={description}
          onChangeText={setDescription}
          onBlur={() => touch('description')}
          maxLength={DESCRIPTION_MAX_LENGTH}
          placeholder="Ne oldu, ne denedin?"
          multiline
          minHeight={120}
          error={descriptionMissing && touched.has('description') ? 'Zorunlu alan' : null}
        />

        {isProposal &&
          PROJECT_PROPOSAL_FIELDS.map((field) => {
            const value = proposal[field.key];
            const missing = value.trim().length === 0;
            return (
              <GlassField
                key={field.key}
                label={field.title}
                value={value}
                onChangeText={(text) => setProposalField(field.key, text)}
                onBlur={() => touch(field.key)}
                // 500'de yazı durur (AC2).
                maxLength={PROJECT_PROPOSAL_MAX_LENGTH}
                multiline
                minHeight={96}
                hint={`${value.length} / ${PROJECT_PROPOSAL_MAX_LENGTH}`}
                error={missing && touched.has(field.key) ? 'Zorunlu alan' : null}
              />
            );
          })}

        {!editing && (
          <View style={styles.field}>
            <Text style={styles.label}>Kim görebilir?</Text>
            <View accessibilityRole="radiogroup" testID="request-audience-menu" style={styles.radioList}>
              {AUDIENCE_OPTIONS.map((option) => {
                const selected = option.value === audience;
                return (
                  <Pressable
                    key={option.value}
                    testID={`request-audience-${option.value}`}
                    onPress={() => setAudience(option.value)}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected, checked: selected }}
                    style={[styles.radioCard, selected && styles.radioCardSelected]}
                  >
                    <View style={[styles.radio, selected && styles.radioSelected]}>
                      {selected ? <View style={styles.radioDot} /> : null}
                    </View>
                    <View style={styles.radioText}>
                      <Text style={styles.radioTitle}>{option.label}</Text>
                      <Text style={styles.radioDescription}>{option.description}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {editing && (
          <ExistingAttachmentsEditor
            attachments={keptAttachments}
            onRemove={(id) => setKeptAttachments((current) => current.filter((a) => a.id !== id))}
            disabled={saving}
          />
        )}
        <AttachmentPicker value={attachments} onChange={setAttachments} existingCount={keptAttachments.length} />

        {send.phase === 'failed' && (
          <View style={styles.failure} testID="submit-error" accessibilityRole="alert">
            <Text style={styles.failureText}>{FAILURE_MESSAGES[send.failure]}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { paddingHorizontal: 16, paddingTop: 8, gap: 20 },
  sent: { flex: 1, justifyContent: 'center', padding: 24, gap: 8 },
  sentTitle: { fontFamily: FONT.bold, fontSize: 22, lineHeight: 28, color: RENK.metin, textAlign: 'center' },
  sentText: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 22, color: RENK.ikincil, textAlign: 'center' },
  trackingNo: { fontFamily: FONT.bold, fontSize: 24, lineHeight: 30, color: RENK.metin, textAlign: 'center', marginBottom: 16 },
  failure: { borderRadius: 14, padding: 12, backgroundColor: RENK.hataZemin },
  failureText: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 20, color: RENK.hata },
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: FONT.bold, fontSize: 15, lineHeight: 20, color: RENK.metin },
  missingText: { fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: RENK.hata },
  radioList: { gap: 10 },
  radioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: RENK.borderStrong,
    backgroundColor: RENK.yuzey,
  },
  radioCardSelected: { borderWidth: 2, borderColor: RENK.metin, backgroundColor: RENK.yumusak },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: RENK.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RENK.yuzey,
  },
  radioSelected: { borderWidth: 2, borderColor: RENK.metin },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: RENK.metin },
  radioText: { flex: 1, gap: 2 },
  radioTitle: { fontFamily: FONT.bold, fontSize: 15, lineHeight: 20, color: RENK.metin },
  radioDescription: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
});
