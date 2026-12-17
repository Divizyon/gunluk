// 05 · GNL-7.3-T2: Uygulama açıkken gelen bildirim gösterilsin mi? Kök düzen (src/app/_layout.tsx) bir kez çağırır.
// Arka planda ve kapalıyken bu kod çalışmaz, bildirimi işletim sistemi gösterir.
import * as Notifications from 'expo-notifications';

import { getOpenRequest } from '../requests/open-request';
import { isShowingChat, parseRequestTarget } from '../requests/request-target';
import { PUSH_SUPPORTED } from './push-registration';

/**
 * Bildirimin götüreceği Sohbet zaten ekrandaysa bildirim gösterilmez. Diğer bütün bildirimler (18:00 hatırlatması
 * dahil) expo-notifications'ın varsayılanıyla aynı biçimde gösterilir.
 */
export function installForegroundNotificationHandler(): void {
  if (!PUSH_SUPPORTED) return;
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const show = !isShowingChat(parseRequestTarget(notification.request.content.data), getOpenRequest());
      return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: show };
    },
    handleError: (id, error) => {
      console.error('Ön planda gelen bildirim işlenemedi', id, error);
    },
  });
}
