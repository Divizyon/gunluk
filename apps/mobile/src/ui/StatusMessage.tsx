import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';

type StatusMessageProps = {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
};

/**
 * Boş liste ve hata durumları (tasarım sistemi §5.4): ne olduğunu söyler, gerekirse tek bir eylem sunar.
 * Hata iç ayrıntı (SQL, anahtar) içermez; ayrıntı konsola yazılır.
 */
export default function StatusMessage({ title, body, actionLabel, onAction, testID }: StatusMessageProps) {
  return (
    <View testID={testID} style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8, paddingHorizontal: 24, paddingVertical: 32 },
  title: { fontSize: 17, lineHeight: 24, fontWeight: '600', color: RENK.metin, textAlign: 'center' },
  body: { fontSize: 15, lineHeight: 22, color: RENK.ikincil, textAlign: 'center' },
  action: {
    marginTop: 8,
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: { opacity: 0.7 },
  actionText: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: RENK.metin },
});
