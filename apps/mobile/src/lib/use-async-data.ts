import { useCallback, useEffect, useState } from 'react';

type AsyncData<T> = {
  /** Son başarılı sonuç; yenileme sürerken ya da yenileme başarısız olunca da eldeki veri gösterilir. */
  data: T | null;
  /** Son yükleme başarısız mı? Ayrıntı kullanıcıya gösterilmez, konsola yazılır. */
  failed: boolean;
  /** Bir yükleme sürüyor mu? (ilk yükleme, `load` değişikliği ya da yenileme) */
  loading: boolean;
  /** Kullanıcı aşağı çekip yenilediği için mi yükleniyor? (RefreshControl'ün dönen göstergesi bunu izler.) */
  refreshing: boolean;
  /** Aynı sorguyu sessizce yeniden çalıştırır ("Tekrar dene", sekmeye dönünce tazeleme). */
  reload: () => void;
  /** Aşağı çekip yenile: `reload` gibi, ama `refreshing` de açılır. */
  refresh: () => void;
};

type Request = { attempt: number; pulled: boolean };
type Settled<T> = { load: () => Promise<T>; attempt: number; data: T | null; failed: boolean };

/**
 * Ekranların veri yükleme durumu (yükleniyor / hata / hazır). `load` değişince (örn. segment değişince)
 * yeniden yüklenir; çağıran `load`'u useCallback ile sarmalıdır. Hata yutulmaz, kaydedilir (AGENTS.md).
 * `loading`, "son sonuç şu anki `load` ve deneme için mi?" sorusundan türetilir; effect içinde state yazılmaz.
 */
export function useAsyncData<T>(load: () => Promise<T>): AsyncData<T> {
  const [request, setRequest] = useState<Request>({ attempt: 0, pulled: false });
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((result) => {
        if (!cancelled) setSettled({ load, attempt: request.attempt, data: result, failed: false });
      })
      .catch((error: unknown) => {
        console.error('Veri yüklenemedi', error);
        if (!cancelled) {
          setSettled((previous) => ({ load, attempt: request.attempt, data: previous?.data ?? null, failed: true }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [load, request.attempt]);

  const reload = useCallback(() => setRequest((current) => ({ attempt: current.attempt + 1, pulled: false })), []);
  const refresh = useCallback(() => setRequest((current) => ({ attempt: current.attempt + 1, pulled: true })), []);

  const loading = settled === null || settled.load !== load || settled.attempt !== request.attempt;

  return {
    data: settled?.data ?? null,
    failed: settled?.failed ?? false,
    loading,
    refreshing: loading && request.pulled,
    reload,
    refresh,
  };
}
