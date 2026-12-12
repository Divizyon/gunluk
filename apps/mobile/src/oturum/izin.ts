// Rol ve izin kontrolü. Tek kaynak veritabanındaki ortak.has_permission (divizyon-veri, K-05):
// rol tablodan okunur, JWT'den değil. Burada yalnızca arayüzün neyi göstereceğine karar verilir;
// asıl koruma RLS'tedir (AGENTS.md: yetkiyi arayüzde gizleyerek sağlama).

import { supabase } from '../lib/supabase';

/**
 * Oturumdaki kullanıcının Günlük'te bu kaynakta bu işlem için izni var mı?
 * Örnek (10 · GNL-1.1-T2, AC1): `await izinVarMi('entries', 'create')`
 * Hata olursa fırlatır; çağıran ekran "bağlantı yok / tekrar dene" durumunu gösterir.
 */
export async function izinVarMi(kaynak: string, islem: string): Promise<boolean> {
  const { data, error } = await supabase.schema('ortak').rpc('has_permission', {
    p_app: 'gunluk',
    p_resource: kaynak,
    p_action: islem,
  });
  if (error) {
    throw new Error(`İzin kontrolü yapılamadı (${kaynak}.${islem}): ${error.message}`);
  }
  return data === true;
}
