import { useCallback, useEffect, useState } from 'react';

import { supabase } from '../lib/supabase';
import { IMAGE_LIMIT_KEYS, parseImageLimits, type ImageLimits } from './image-limits';

type State =
  | { status: 'loading' }
  | { status: 'ready'; limits: ImageLimits }
  | { status: 'error' };

/**
 * Görsel sınırlarını gunluk.settings'ten bir kez okur (oturum açmış kullanıcı okuyabilir).
 * Okunamazsa varsayılan değere düşülmez: `status: 'error'` döner, `reload` ile tekrar denenir.
 */
export function useImageLimits() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    void fetchImageLimits().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, []);

  // Kullanıcı "Tekrar dene"ye basınca çağrılır.
  const reload = useCallback(async () => {
    setState({ status: 'loading' });
    setState(await fetchImageLimits());
  }, []);

  return {
    limits: state.status === 'ready' ? state.limits : null,
    loading: state.status === 'loading',
    failed: state.status === 'error',
    reload,
  };
}

async function fetchImageLimits(): Promise<State> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('settings')
    .select('key, int_value, text_value')
    .in('key', [...IMAGE_LIMIT_KEYS]);

  if (error) {
    console.error('Görsel sınırları okunamadı', error);
    return { status: 'error' };
  }
  const limits = parseImageLimits(data ?? []);
  if (!limits) {
    console.error('Görsel sınırları eksik ya da geçersiz', data);
    return { status: 'error' };
  }
  return { status: 'ready', limits };
}
