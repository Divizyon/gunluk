// 19 · GNL-2.4-T2 · Talebi düzenleme: başlık ve açıklamayı günceller.
// Kim, ne zaman düzenleyebilir kuralı veritabanında (divizyon-veri #112, gunluk.can_edit_request):
// yalnız talep sahibi, talep Açık ya da Üstlenildi iken ve ilk yanıt gelmeden. "requests: sahibi ilk yanita kadar
// gunceller" politikası bu fonksiyona bağlı; istemcinin yazabildiği kolonlar yalnız title ve description.
// Kural burada kopyalanmaz: ekranı atlayan istek de reddedilir.
//
// Proje önerisi alanları ve ekler aynı görevin devamı: talep formuna proje alanları (#63) ve ek listesi (#69)
// girince burada request_project_details ve request_attachments güncellemesi eklenecek.

import { supabase } from '../lib/supabase';

export type RequestChanges = {
  title: string;
  description: string;
};

/**
 * updated: kaydedildi. notEditable: kural reddetti (ekran açıkken ilk yanıt geldi, talep kapandı ya da sahibi
 * değil); RLS bu durumda hata vermez, hiçbir satırı güncellemez.
 */
export type UpdateRequestResult = 'updated' | 'notEditable';

/** Başlık ve açıklamayı günceller. Ağ ya da veritabanı hatasında fırlatır. */
export async function updateRequest(requestId: string, changes: RequestChanges): Promise<UpdateRequestResult> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('requests')
    .update({ title: changes.title, description: changes.description })
    .eq('id', requestId)
    .select('id');

  if (error) {
    throw error;
  }
  return data.length > 0 ? 'updated' : 'notEditable';
}
