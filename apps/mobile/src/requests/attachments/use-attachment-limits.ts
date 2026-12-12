import { useCallback, useEffect, useState } from 'react';

import { supabase } from '../../lib/supabase';
import {
  ATTACHMENT_LIMIT_KEYS,
  parseAttachmentLimits,
  type AttachmentLimits,
} from './attachment-limits';

type State =
  | { status: 'loading' }
  | { status: 'ready'; limits: AttachmentLimits }
  | { status: 'error' };

/**
 * Ek sınırlarını gunluk.settings'ten bir kez okur (oturum açmış kullanıcı okuyabilir; GNL-2.2-T1).
 * Okunamazsa varsayılan değere düşülmez: `failed` döner, `reload` ile tekrar denenir.
 */
export function useAttachmentLimits() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    // Ekran kapandıysa eski cevap yok sayılır.
    let active = true;
    void fetchAttachmentLimits().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, []);

  // Kullanıcı "Tekrar dene"ye basınca çağrılır.
  const reload = useCallback(async () => {
    setState({ status: 'loading' });
    setState(await fetchAttachmentLimits());
  }, []);

  return {
    limits: state.status === 'ready' ? state.limits : null,
    loading: state.status === 'loading',
    failed: state.status === 'error',
    reload,
  };
}

async function fetchAttachmentLimits(): Promise<State> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('settings')
    .select('key, int_value, text_value')
    .in('key', [...ATTACHMENT_LIMIT_KEYS]);

  if (error) {
    console.error('Ek sınırları okunamadı', error);
    return { status: 'error' };
  }
  const limits = parseAttachmentLimits(data ?? []);
  if (!limits) {
    console.error('Ek sınırları eksik ya da geçersiz', data);
    return { status: 'error' };
  }
  return { status: 'ready', limits };
}
