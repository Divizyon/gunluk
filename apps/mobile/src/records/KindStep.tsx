import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import { CARD_SHADOW } from '../ui/card-shadow';
import Icon from '../ui/Icon';
import ScreenTopBar from '../ui/ScreenTopBar';
import { KIND_STYLES } from './EntryKindBadge';
import { kindLabel } from './record-labels';
import { RECORD_KINDS, type RecordKind } from './record-types';
import { KIND_DESCRIPTIONS, KIND_STEP_TITLE } from './record-prompts';

type KindStepProps = {
  /** Üst çubuk başlığı: "Yeni kayıt" ya da "Kaydı düzenle". */
  title: string;
  /** "Değiştir" ile dönüldüyse o anki tür; seçili görünür. Yeni kayıtta null. */
  value: RecordKind | null;
  onSelect: (kind: RecordKind) => void;
};

/**
 * 12 · GNL-1.3-T2: kaydın ilk adımı. Üç büyük seçenek, her birinde tür adı ve kısa açıklama. Tür seçilmeden editöre
 * geçilemez; Kaydet de bu adımda yoktur. Yazılan metin RecordForm'da durur, bu adıma dönmek ona dokunmaz.
 */
export default function KindStep({ title, value, onSelect }: KindStepProps) {
  return (
    <View style={styles.root}>
      <ScreenTopBar title={title} backIcon="close" backLabel="Kapat" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading} accessibilityRole="header">
          {KIND_STEP_TITLE}
        </Text>
        {RECORD_KINDS.map((kind) => {
          const style = KIND_STYLES[kind];
          const selected = value === kind;
          return (
            <Pressable
              key={kind}
              testID={`kind-step-${kind}`}
              onPress={() => onSelect(kind)}
              accessibilityRole="button"
              accessibilityLabel={`${kindLabel(kind)}. ${KIND_DESCRIPTIONS[kind]}`}
              accessibilityState={{ selected }}
              style={({ pressed }) => [styles.option, selected && { borderColor: style.color }, pressed && styles.pressed]}
            >
              <View style={[styles.iconBox, { backgroundColor: style.background }]}>
                <Icon name={style.icon} color={style.color} size={22} bold />
              </View>
              <View style={styles.text}>
                <Text style={styles.label}>{kindLabel(kind)}</Text>
                <Text style={styles.description}>{KIND_DESCRIPTIONS[kind]}</Text>
              </View>
              <Icon name="chevron-right" color={RENK.metin} size={20} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32, gap: 14 },
  heading: { fontFamily: FONT.bold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3, color: RENK.metin, marginBottom: 6 },
  option: {
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: RENK.yuzey,
    ...CARD_SHADOW,
  },
  pressed: { opacity: 0.7 },
  iconBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0, gap: 3 },
  label: { fontFamily: FONT.bold, fontSize: 18, lineHeight: 24, color: RENK.metin },
  description: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 20, color: RENK.ikincil },
});
