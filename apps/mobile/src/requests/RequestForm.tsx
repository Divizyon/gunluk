import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { PickedAttachment } from './attachments/attachment-types';
import AttachmentPicker from './attachments/AttachmentPicker';
import { AUDIENCE_OPTIONS, DEFAULT_AUDIENCE, type Audience } from './audience';
import {
  EMPTY_PROJECT_PROPOSAL,
  isProjectProposal,
  isProjectProposalComplete,
  PROJECT_PROPOSAL_FIELDS,
  PROJECT_PROPOSAL_MAX_LENGTH,
  projectProposalToSend,
  type ProjectProposal,
} from './project-proposal';
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH, type RequestType } from './request-types';

export type NewRequest = {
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
};

type Props =
  | {
      mode?: 'create';
      // Tür ve alt tür listesi tablodan okunup verilir (request-types-query.ts).
      types: RequestType[];
      // Kaydetme işlemi (GNL-2.1-T2) henüz yok; formu kullanan yer bu fonksiyonu verir.
      onSubmit: (request: NewRequest) => void;
    }
  | {
      // 19 · GNL-2.4-T2 · Düzenleme: form talebin mevcut başlığı, açıklaması ve (proje önerisiyse) dört proje
      // alanıyla açılır. Tür, alt tür ve "Kim görebilir" değiştirilemediği için gösterilmez. Ekler, dosya yükleme
      // talep gönderme akışında (GNL-2.1-T6, #95) gelince eklenecek.
      mode: 'edit';
      initial: RequestEdit;
      onSave: (changes: RequestEdit) => void;
      // Kaydetme sürerken "Kaydet" pasif olur; iki kez basılamaz.
      saving?: boolean;
    };

export default function RequestForm(props: Props) {
  const editing = props.mode === 'edit';
  const types = props.mode === 'edit' ? [] : props.types;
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

  const selectedType = types.find((type) => type.id === typeId);
  const subtypes = selectedType?.subtypes ?? [];

  const typeMissing = typeId === null;
  const titleMissing = title.trim().length === 0;
  const descriptionMissing = description.trim().length === 0;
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
      (props.initial.projectProposal !== null &&
        PROJECT_PROPOSAL_FIELDS.some(
          (field) => proposal[field.key].trim() !== props.initial.projectProposal?.[field.key],
        )));
  const saving = props.mode === 'edit' && props.saving === true;
  const canSubmit = editing
    ? !titleMissing && !descriptionMissing && !proposalMissing && changed && !saving
    : !typeMissing && !titleMissing && !descriptionMissing && !proposalMissing;

  function setProposalField(field: keyof ProjectProposal, value: string) {
    setProposal((previous) => ({ ...previous, [field]: value }));
  }

  function selectType(newTypeId: string) {
    setTypeId(newTypeId);
    // Tür değişince eski türün alt türü geçersiz olur.
    setSubtypeId(null);
  }

  function submit() {
    if (!canSubmit) return;
    if (props.mode === 'edit') {
      props.onSave({
        title: title.trim(),
        description: description.trim(),
        projectProposal: isProposal ? trimProposal(proposal) : null,
      });
      return;
    }
    if (typeId === null) return;
    props.onSubmit({
      typeId,
      subtypeId,
      title: title.trim(),
      description: description.trim(),
      audience,
      projectProposal: projectProposalToSend(selectedType?.code, proposal),
      attachments,
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>{editing ? 'Talebi düzenle' : 'Yeni talep'}</Text>

      {!editing && <FieldLabel label="Tür" missing={typeMissing} />}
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

      {isProposal &&
        PROJECT_PROPOSAL_FIELDS.map((field) => {
          const value = proposal[field.key];
          const missing = value.trim().length === 0;
          return (
            <View key={field.key} style={styles.field}>
              <FieldLabel label={field.title} missing={missing} />
              <TextInput
                style={[styles.input, styles.proposalInput, missing && styles.inputMissing]}
                value={value}
                onChangeText={(text) => setProposalField(field.key, text)}
                // 500'de yazı durur (AC2).
                maxLength={PROJECT_PROPOSAL_MAX_LENGTH}
                multiline
                textAlignVertical="top"
                accessibilityLabel={field.title}
              />
              <Text style={styles.counter}>
                {value.length}/{PROJECT_PROPOSAL_MAX_LENGTH}
              </Text>
            </View>
          );
        })}

      {!editing && <FieldLabel label="Kim görebilir?" missing={false} />}
      {!editing && AUDIENCE_OPTIONS.map((option) => (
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

      {!editing && <AttachmentPicker value={attachments} onChange={setAttachments} />}

      <Pressable
        style={[styles.submit, !canSubmit && styles.submitDisabled]}
        onPress={submit}
        disabled={!canSubmit}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSubmit }}
      >
        <Text style={styles.submitText}>{editing ? (saving ? 'Kaydediliyor…' : 'Kaydet') : 'Gönder'}</Text>
      </Pressable>
    </ScrollView>
  );
}

/** Proje alanlarının baştaki ve sondaki boşlukları atılır (yeni talepte projectProposalToSend de aynısını yapar). */
function trimProposal(proposal: ProjectProposal): ProjectProposal {
  return {
    problem: proposal.problem.trim(),
    targetAudience: proposal.targetAudience.trim(),
    whyNow: proposal.whyNow.trim(),
    teamNeed: proposal.teamNeed.trim(),
  };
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
  field: { gap: 6 },
  proposalInput: { minHeight: 80 },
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
