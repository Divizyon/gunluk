import { useState } from 'react';
import { Animated, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Avatar from '../ui/Avatar';
import Text from '../ui/AppText';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import { usePressScale } from '../ui/glass/use-press-scale';
import { useKeyboardHeight } from '../ui/use-keyboard-height';
import { COMMENT_MAX_LENGTH } from './comment-types';

type Props = {
  initials: string;
  onSend: (body: string) => void;
};

/**
 * Detayın altında sabit yorum alanı: solda kişinin avatarı, ortada büyüyen yazı alanı (en çok 4 satır), sağda gönder.
 * Gönder yalnız yazı varken etkin; sınıra yaklaşınca kalan karakter görünür.
 */
export default function CommentComposer({ initials, onSend }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  // Klavye açıkken alan klavyeye yapışır: alttaki güvenli alan boşluğu (ev çubuğu payı) o sırada gereksizdir.
  const keyboardOpen = useKeyboardHeight() > 0;
  const { scale, pressIn, pressOut } = usePressScale();
  const trimmed = text.trim();
  const remaining = COMMENT_MAX_LENGTH - text.length;

  const send = () => {
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <GlassView variant="clear" radius={0} style={[styles.bar, { paddingBottom: keyboardOpen ? 10 : Math.max(insets.bottom, 10) }]}>
      <Avatar initials={initials} size={32} own />
      <View style={styles.field}>
        <TextInput
          testID="comment-input"
          value={text}
          onChangeText={setText}
          placeholder="Yorum yaz…"
          placeholderTextColor={RENK.pasifIkon}
          multiline
          maxLength={COMMENT_MAX_LENGTH}
          style={styles.input}
          accessibilityLabel="Yorum yaz"
        />
        {remaining <= 100 ? <Text style={styles.remaining}>{remaining}</Text> : null}
      </View>
      <Pressable
        testID="comment-send"
        onPress={send}
        onPressIn={pressIn}
        onPressOut={pressOut}
        disabled={!trimmed}
        accessibilityRole="button"
        accessibilityLabel="Yorumu gönder"
        accessibilityState={{ disabled: !trimmed }}
        hitSlop={6}
      >
        <Animated.View style={[styles.send, !trimmed && styles.sendIdle, { transform: [{ scale }] }]}>
          <Icon name="send" color={trimmed ? RENK.turuncuUstu : RENK.pasifIkon} size={18} bold />
        </Animated.View>
      </Pressable>
    </GlassView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(33,33,33,0.08)',
  },
  field: {
    flex: 1,
    minHeight: 40,
    maxHeight: 112,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(33,33,33,0.08)',
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  input: { fontFamily: FONT.regular, fontSize: 15, lineHeight: 20, color: RENK.metin, paddingTop: 9, paddingBottom: 9, maxHeight: 100 },
  remaining: { position: 'absolute', right: 12, bottom: 3, fontFamily: FONT.medium, fontSize: 10, color: RENK.ikincil },
  send: { width: 40, height: 40, borderRadius: 20, backgroundColor: RENK.turuncuKoyu, alignItems: 'center', justifyContent: 'center' },
  sendIdle: { backgroundColor: RENK.bgMuted },
});
