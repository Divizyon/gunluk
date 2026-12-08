// Kaydetme akışı (22 · GNL-1.1-T3): "Kaydet" kaydı gunluk.entries'e yazar.
// İstemci yalnızca tür ve metni gönderir; id, user_id ve zaman damgasını veritabanı doldurur, tarih bugündür
// (11 · GNL-1.2-T3). Yazma izni ve metin kısıtları RLS ve tablo kısıtlarında korunur; buradaki iş yalnızca yazmak.

import { supabase } from '../lib/supabase';
import type { RecordKind } from './record-types';
import { classifySaveFailure, type SaveResult } from './record-rules';

export async function saveEntry(record: { kind: RecordKind; body: string }): Promise<SaveResult> {
  try {
    const { error, status } = await supabase
      .schema('gunluk')
      .from('entries')
      .insert({ kind: record.kind, body: record.body });
    if (error) {
      // Hata yutulmaz, kaydedilir; kullanıcıya iç ayrıntı (SQL, kod) gösterilmez.
      console.error('Kayıt kaydedilemedi', error);
      return { ok: false, failure: classifySaveFailure({ status, error }) };
    }
    return { ok: true };
  } catch (error: unknown) {
    console.error('Kayıt kaydedilirken beklenmeyen hata', error);
    return { ok: false, failure: 'rejected' };
  }
}
