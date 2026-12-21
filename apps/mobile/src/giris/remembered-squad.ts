// Kod ekranını kişinin squad rengine boyamak için (yerel tasarım). Giriş yapılmadan kişinin squad'ı veritabanından
// okunamaz (okunabilseydi e-postadan ekip öğrenilebilirdi); bu yüzden başarılı girişten sonra squad adı yalnız bu
// telefonda, e-postayla birlikte saklanır. Aynı e-posta tekrar girilince renk buradan gelir; ilk girişte varsayılan renk.
import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase } from '../lib/supabase';

const KEY = 'giris.rememberedSquad';

type Remembered = { email: string; squadName: string };

/** Girilen e-posta bu telefonda daha önce giriş yapmışsa squad adı; yoksa null. */
export async function rememberedSquadFor(email: string): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<Remembered>;
    return value.email === email.trim().toLowerCase() && typeof value.squadName === 'string' ? value.squadName : null;
  } catch (error: unknown) {
    console.error('Hatırlanan squad okunamadı', error);
    return null;
  }
}

/** Oturum açıldıktan sonra kişinin squad'ını okuyup bu telefonda saklar. Hata girişi durdurmaz, yalnız kaydedilir. */
export async function rememberSquad(email: string): Promise<void> {
  try {
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) return;
    const { data, error } = await supabase
      .schema('ortak')
      .from('squad_members')
      .select('member_role, squads(name)')
      .eq('user_id', userId)
      .is('left_on', null)
      .overrideTypes<{ member_role: string; squads: { name: string } | null }[], { merge: false }>();
    if (error) throw error;
    const rows = data ?? [];
    const row = rows.find((r) => r.member_role === 'uye' && r.squads) ?? rows.find((r) => r.squads);
    if (!row?.squads) return;
    await AsyncStorage.setItem(KEY, JSON.stringify({ email: email.trim().toLowerCase(), squadName: row.squads.name }));
  } catch (error: unknown) {
    console.error('Squad hatırlanamadı', error);
  }
}
