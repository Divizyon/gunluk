import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AnaButon } from '../giris/GirisBilesenleri';
import { RENK } from '../giris/tema';
import { BODY_MAX_LENGTH, canSave } from './record-rules';

type RecordFormProps = {
  /** Kaydetme akışı ayrı task'ta (22 · GNL-1.1-T3); verilmezse "Kaydet" bir şey yapmaz. */
  onSave?: (body: string) => void;
};

export default function RecordForm({ onSave }: RecordFormProps) {
  const [body, setBody] = useState('');
  const saveDisabled = !canSave(body);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextInput
          testID="record-body"
          accessibilityLabel="Kayıt metni"
          style={styles.bodyInput}
          value={body}
          onChangeText={setBody}
          placeholder="Bugün Divizyon'da neler yaptın?"
          placeholderTextColor={RENK.ikincil}
          multiline
          textAlignVertical="top"
          maxLength={BODY_MAX_LENGTH}
        />
        <Text testID="char-counter" style={styles.counter}>
          {body.length} / {BODY_MAX_LENGTH}
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <AnaButon baslik="Kaydet" pasif={saveDisabled} onPress={() => onSave?.(body)} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: RENK.zemin },
  content: { padding: 16, gap: 8 },
  bodyInput: {
    minHeight: 200,
    borderWidth: 1,
    borderColor: RENK.kenar,
    borderRadius: 12,
    backgroundColor: RENK.yuzey,
    color: RENK.metin,
    padding: 14,
    fontSize: 16,
  },
  counter: { alignSelf: 'flex-end', color: RENK.ikincil, fontSize: 13 },
  footer: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: RENK.kenar,
  },
});
