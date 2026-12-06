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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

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

      <View style={[styles.footer, { paddingBottom: footerBottom }]}>
        <AnaButon baslik="Kaydet" pasif={saveDisabled} onPress={() => onSave?.(body)} />
      </View>
    </View>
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
