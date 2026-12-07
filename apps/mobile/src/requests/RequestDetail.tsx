import type { ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AUDIENCE_OPTIONS } from './audience';
import { REQUEST_STATUSES, type RequestDetails, type RequestStatus } from './my-requests';
import { formatDate } from '../utils/format-date';

type Props = {
  // null: talep yok ya da görme yetkisi yok. Asıl korumayı veritabanı (RLS, can_see_request) yapar;
  // yetkisi olmayana talep hiç gelmez, ekran yalnızca bunu kullanıcıya söyler.
  request: RequestDetails | null;
  // Durumlar dışarıdan verilebilir; tablo hazır olunca gerçek liste buradan geçecek.
  statuses?: RequestStatus[];
  onBack: () => void;
  // Verilmezse "İptal et" düğmesi görünmez. Kimin görebileceğine çağıran karar verir (canCancel).
  onCancel?: () => void;
};

export default function RequestDetail({
  request,
  statuses = REQUEST_STATUSES,
  onBack,
  onCancel,
}: Props) {
  if (request === null) {
    return (
      <View style={styles.container}>
        <BackButton onPress={onBack} />
        <View style={styles.notFound}>
          {/* Yetkisiz ve olmayan talep için aynı mesaj: talebin var olup olmadığı belli edilmez. */}
          <Text style={styles.notFoundTitle}>Talep açılamadı</Text>
          <Text style={styles.notFoundDescription}>
            Bu talep bulunamadı ya da görme yetkin yok.
          </Text>
        </View>
      </View>
    );
  }

  const status = statuses.find((s) => s.code === request.status);
  const audience = AUDIENCE_OPTIONS.find((o) => o.value === request.audience);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <BackButton onPress={onBack} />

      <Text style={styles.trackingNo}>{request.trackingNo}</Text>
      <Text style={styles.title}>{request.title}</Text>

      <View style={styles.statusBox}>
        <Text style={styles.statusLabel}>{status?.label ?? request.status}</Text>
        {status && <Text style={styles.statusDescription}>{status.description}</Text>}
      </View>

      <Field label="Açıklama">
        <Text style={styles.value}>{request.description}</Text>
      </Field>
      <Field label="Tür">
        <Text style={styles.value}>{request.typeName}</Text>
      </Field>
      {/* Alt türü olmayan talepte alan hiç görünmez. */}
      {request.subtypeName !== null && (
        <Field label="Alt tür">
          <Text style={styles.value}>{request.subtypeName}</Text>
        </Field>
      )}
      <Field label="Oluşturulma tarihi">
        <Text style={styles.value}>{formatDate(request.createdAt)}</Text>
      </Field>
      <Field label="Kim görebilir?">
        <Text style={styles.value}>{audience?.label ?? request.audience}</Text>
        {audience && <Text style={styles.secondary}>{audience.description}</Text>}
      </Field>
      <Field label="Üstlenenler">
        {request.claimedBy.length > 0 ? (
          request.claimedBy.map((name) => (
            <Text key={name} style={styles.value}>
              {name}
            </Text>
          ))
        ) : (
          <Text style={styles.secondary}>Henüz üstlenen yok</Text>
        )}
      </Field>

      {onCancel && <CancelButton onConfirm={onCancel} />}
    </ScrollView>
  );
}

// Onay penceresi: "Vazgeç" hiçbir şey yapmaz, "İptal et" talebi iptal eder.
function CancelButton({ onConfirm }: { onConfirm: () => void }) {
  function askConfirmation() {
    Alert.alert(
      'Talebi iptal et',
      'Bu talebi iptal etmek istiyor musun? İptal edilen talep sorumluların listesinden kalkar ve bu işlem geri alınamaz.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'İptal et', style: 'destructive', onPress: onConfirm },
      ],
    );
  }

  return (
    <Pressable style={styles.cancel} onPress={askConfirmation} accessibilityRole="button">
      <Text style={styles.cancelText}>Talebi iptal et</Text>
    </Pressable>
  );
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable style={styles.back} onPress={onPress} accessibilityRole="button">
      <Text style={styles.backText}>‹ Taleplerim</Text>
    </Pressable>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const BLUE = '#1565c0';
const RED = '#c62828';

// Dokunma alanı en az 44 px (erişilebilirlik).
const MIN_TOUCH_SIZE = 44;

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, gap: 8 },
  back: {
    alignSelf: 'flex-start',
    minHeight: MIN_TOUCH_SIZE,
    minWidth: MIN_TOUCH_SIZE,
    justifyContent: 'center',
  },
  backText: { fontSize: 16, color: BLUE },
  trackingNo: {
    alignSelf: 'flex-start',
    fontSize: 12,
    color: '#555',
    backgroundColor: '#eee',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 8,
  },
  title: { fontSize: 22, fontWeight: '700' },
  statusBox: { backgroundColor: '#e3f2fd', borderRadius: 8, padding: 10, gap: 2 },
  statusLabel: { fontSize: 15, fontWeight: '700', color: BLUE },
  statusDescription: { fontSize: 13, color: '#333' },
  field: { marginTop: 8, gap: 2 },
  label: { fontSize: 13, fontWeight: '600', color: '#666' },
  value: { fontSize: 15 },
  secondary: { fontSize: 13, color: '#666' },
  cancel: {
    marginTop: 24,
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: RED,
    alignItems: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '600', color: RED },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  notFoundTitle: { fontSize: 18, fontWeight: '700' },
  notFoundDescription: { fontSize: 14, color: '#555', textAlign: 'center' },
});
