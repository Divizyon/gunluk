// 05 · GNL-7.3-T2: Bildirime dokununca ilgili ekrana gider (uygulama kapalı, arka planda ya da açıkken).
// Hedef ayrıca saklanmaz: expo-notifications son dokunuşu temizlenene kadar tutar. Oturum kapalıyken dokunulduysa
// yanıt girişe kadar bekler ve girişten sonra aynı ekrana gidilir.
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { parseRequestTarget, requestTargetHref } from '../requests/request-target';
import { PUSH_SUPPORTED } from './push-registration';

// Web'de bu API yoktur ve çağrılırsa hata fırlatır. PUSH_SUPPORTED çalışma boyunca değişmez; hook sırası sabittir.
const useLastResponse = PUSH_SUPPORTED ? Notifications.useLastNotificationResponse : () => null;

/** ready: oturum açık ve uygulama ekranları bağlı mı? Kök düzende bir kez kullanılır. */
export function useNotificationNavigation(ready: boolean): void {
  const response = useLastResponse();

  useEffect(() => {
    if (!response) return;
    const { identifier, content } = response.notification.request;
    const target =
      response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER ? parseRequestTarget(content.data) : null;
    if (target !== null) {
      if (!ready) return;
      // navigate: aynı talep zaten üstteyse ikinci kez açılmaz, yalnız sekmesi değişir.
      router.navigate(requestTargetHref(target, identifier));
    }
    // Aynı dokunuş bir daha işlenmesin. Hedefi olmayan bildirimde (ör. hatırlatma) uygulama normal açılır.
    Notifications.clearLastNotificationResponse();
  }, [response, ready]);
}

/** Çıkışta çağrılır: bekleyen dokunuş, sonra giriş yapan başka bir hesabı eski hedefe götürmesin. */
export function clearPendingNotificationResponse(): void {
  if (!PUSH_SUPPORTED) return;
  try {
    Notifications.clearLastNotificationResponse();
  } catch (error: unknown) {
    console.error('Bekleyen bildirim yanıtı temizlenemedi', error);
  }
}

/**
 * Çıkışta çağrılır: bildirim çubuğunda duran talep bildirimlerini kapatır; sonra giriş yapan başka bir hesap bunlara
 * dokunup eski hedefe gitmesin. Talebe götürmeyen bildirimler (ör. 18:00 hatırlatması) kalır.
 * Hata yalnız kaydedilir, fırlatılmaz; biri kapatılamazsa diğerleri yine kapatılır.
 */
export async function dismissRequestNotifications(): Promise<void> {
  if (!PUSH_SUPPORTED) return;
  try {
    const presented = await Notifications.getPresentedNotificationsAsync();
    const results = await Promise.allSettled(
      presented
        .filter(({ request }) => parseRequestTarget(request.content.data) !== null)
        .map(({ request }) => Notifications.dismissNotificationAsync(request.identifier)),
    );
    for (const result of results) {
      if (result.status === 'rejected') console.error('Talep bildirimi kapatılamadı', result.reason);
    }
  } catch (error: unknown) {
    console.error('Bildirim çubuğundaki talep bildirimleri okunamadı', error);
  }
}
