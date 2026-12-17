// 05 · GNL-7.3-T2: O an ekranda (odakta) olan talep ve sekmesi. Bildirim handler'ı React dışında çalıştığı için
// durum modül düzeyinde tutulur (ui/toast.ts gibi). Yazan: app/requests/[id].tsx; okuyan: foreground-handler.ts.
import type { RequestTarget } from './request-target';

let current: RequestTarget | null = null;

/** Açık talebi kaydeder; dönen fonksiyon kaydı siler (arada başka ekran kaydettiyse ona dokunmaz). */
export function markRequestOpen(target: RequestTarget): () => void {
  current = target;
  return () => {
    if (current === target) current = null;
  };
}

export function getOpenRequest(): RequestTarget | null {
  return current;
}
