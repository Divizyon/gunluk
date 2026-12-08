import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IkincilButon } from '../../../giris/GirisBilesenleri';
import { RENK } from '../../../giris/tema';
import type { RequestDetails } from '../../../requests/my-requests';
import { fetchRequestDetail } from '../../../requests/request-detail-query';
import { PROJECT_PROPOSAL_FIELDS, type ProjectProposal } from '../../../requests/project-proposal';
import { updateRequest, type RequestChanges } from '../../../requests/request-update';
import RequestForm, { type RequestEdit } from '../../../requests/RequestForm';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  // request null: talep yok ya da görme yetkisi yok.
  | { status: 'ready'; request: RequestDetails | null };

// 19 · GNL-2.4-T2 · Talebi düzenleme ekranı. Talep detayındaki "Talebi düzenle" ile açılır.
// Form talebin mevcut başlığı, açıklaması ve (proje önerisiyse) dört proje alanıyla açılır (AC1, AC4);
// kaydedince detaya dönülür, detay yeniden okunur. Yalnız değişen kısım yazılır.
// Düzenlenebilirliği veritabanı söyler (canEdit, gunluk.can_edit_request) ve kaydederken yeniden uygular.
export default function EditRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [saving, setSaving] = useState(false);

  // Her artışta talep yeniden istenir ("Tekrar dene").
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ekran kapandıysa ya da yeni istek başladıysa eski cevap yok sayılır.
    let stale = false;
    fetchRequestDetail(id).then(
      (request) => {
        if (!stale) setLoadState({ status: 'ready', request });
      },
      (error: unknown) => {
        // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir.
        console.error('Düzenlenecek talep okunamadı', error);
        if (!stale) setLoadState({ status: 'error' });
      },
    );
    return () => {
      stale = true;
    };
  }, [id, attempt]);

  function goBack() {
    // Bağlantıyla doğrudan açıldıysa geri gidilecek ekran yoktur; talebin detayına gidilir.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({ pathname: '/requests/[id]', params: { id } });
    }
  }

  async function save(initial: RequestEdit, edited: RequestEdit) {
    setSaving(true);
    try {
      const result = await updateRequest(id, changesBetween(initial, edited));
      if (result === 'updated') {
        goBack();
        return;
      }
      // Ekran açıkken talebe ilk yanıt geldi ya da talep kapandı: kural güncellemeyi reddetti.
      Alert.alert(
        'Talep artık düzenlenemez',
        'Talebe yanıt gelmiş ya da talep kapanmış. Değişikliklerin kaydedilmedi.',
        [{ text: 'Tamam', onPress: goBack }],
      );
    } catch (error: unknown) {
      // Kullanıcıya iç ayrıntı gösterilmez; hata yutulmaz, kaydedilir. Form açık kalır, yazılanlar kaybolmaz.
      console.error('Talep kaydedilemedi', error);
      Alert.alert('Kaydedilemedi', 'Bağlantını kontrol edip tekrar dene. Yazdıkların formda duruyor.');
    } finally {
      setSaving(false);
    }
  }

  if (loadState.status === 'loading') {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]}>
        <ActivityIndicator color={RENK.metin} />
      </SafeAreaView>
    );
  }

  if (loadState.status === 'error') {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]}>
        <View style={styles.message}>
          <Text style={styles.messageTitle}>Talep yüklenemedi</Text>
          <Text style={styles.messageText}>Bağlantını kontrol edip tekrar dene.</Text>
          <IkincilButon
            baslik="Tekrar dene"
            onPress={() => {
              setLoadState({ status: 'loading' });
              setAttempt((n) => n + 1);
            }}
          />
          <IkincilButon baslik="Geri dön" onPress={goBack} />
        </View>
      </SafeAreaView>
    );
  }

  const request = loadState.request;

  // Talep yok, görme yetkisi yok ya da artık düzenlenemiyor (sahibi değil, yanıt geldi, kapandı):
  // form açılmaz. Bağlantıyla doğrudan gelinse de aynı.
  if (request === null || !request.canEdit) {
    return (
      <SafeAreaView style={[styles.screen, styles.centered]}>
        <View style={styles.message}>
          <Text style={styles.messageTitle}>Bu talep düzenlenemez</Text>
          <Text style={styles.messageText}>
            Talebi yalnızca sahibi, talebe ilk yanıt gelene kadar düzenleyebilir.
          </Text>
          <IkincilButon baslik="Geri dön" onPress={goBack} />
        </View>
      </SafeAreaView>
    );
  }

  const initial: RequestEdit = {
    title: request.title,
    description: request.description,
    projectProposal: request.projectProposal,
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable style={styles.back} onPress={goBack} accessibilityRole="button" disabled={saving}>
          <Text style={styles.backText}>‹ Vazgeç</Text>
        </Pressable>
      </View>
      <RequestForm
        mode="edit"
        initial={initial}
        onSave={(edited) => void save(initial, edited)}
        saving={saving}
      />
    </SafeAreaView>
  );
}

/** Formdaki değerlerden yalnız değişen kısımları çıkarır; değişmeyen tabloya yazılmaz. */
function changesBetween(initial: RequestEdit, edited: RequestEdit): RequestChanges {
  const changes: RequestChanges = {};
  if (edited.title !== initial.title || edited.description !== initial.description) {
    changes.text = { title: edited.title, description: edited.description };
  }
  if (edited.projectProposal && initial.projectProposal && proposalChanged(initial.projectProposal, edited.projectProposal)) {
    changes.projectProposal = edited.projectProposal;
  }
  return changes;
}

function proposalChanged(before: ProjectProposal, after: ProjectProposal): boolean {
  return PROJECT_PROPOSAL_FIELDS.some((field) => before[field.key] !== after[field.key]);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
  centered: { justifyContent: 'center', padding: 24 },
  header: { paddingHorizontal: 16 },
  back: { alignSelf: 'flex-start', minHeight: 44, minWidth: 44, justifyContent: 'center' },
  backText: { fontSize: 16, color: '#1565c0' },
  message: { gap: 12 },
  messageTitle: { fontSize: 18, fontWeight: '700', color: RENK.metin, textAlign: 'center' },
  messageText: { fontSize: 14, color: RENK.ikincil, textAlign: 'center' },
});
