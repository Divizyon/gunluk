// Kayıt detayında yazar satırı için: kaydı yazan kişinin adı, profil resmi ve squad'ı (Akış kartıyla aynı kaynaklar:
// ortak.users ve sürmekte olan ortak.squad_members). Okunamazsa detay yine açılır, yalnız yazar satırı sade kalır.
import { fetchAvatarUrls } from '../avatar/avatar-urls';
import { fullNameOf } from '../lib/person-name';
import { supabase } from '../lib/supabase';

export type RecordAuthor = {
  name: string | null;
  initials: { name: string; surname: string };
  avatarUri: string | null;
  squadName: string | null;
};

type UserRow = { name: string; surname: string; avatar_url: string | null };
type MembershipRow = { member_role: string; squads: { name: string } | null };

export async function fetchRecordAuthor(userId: string): Promise<RecordAuthor> {
  const [userResult, membershipResult] = await Promise.all([
    supabase
      .schema('ortak')
      .from('users')
      .select('name, surname, avatar_url')
      .eq('id', userId)
      .maybeSingle()
      .overrideTypes<UserRow | null, { merge: false }>(),
    supabase
      .schema('ortak')
      .from('squad_members')
      .select('member_role, squads(name)')
      .eq('user_id', userId)
      .is('left_on', null)
      .overrideTypes<MembershipRow[], { merge: false }>(),
  ]);
  if (userResult.error) throw userResult.error;
  if (membershipResult.error) throw membershipResult.error;
  const user = userResult.data;
  const avatarUrls = await fetchAvatarUrls([user?.avatar_url]);
  // Üye olduğu squad, mentor olduğu squad'dan önce gelir (Akış'la aynı kural).
  const membership = [...membershipResult.data].sort((a, b) => (a.member_role === 'uye' ? -1 : 1) - (b.member_role === 'uye' ? -1 : 1))[0];
  return {
    name: user ? fullNameOf(user.name, user.surname) : null,
    initials: { name: user?.name ?? '', surname: user?.surname ?? '' },
    avatarUri: user?.avatar_url ? (avatarUrls.get(user.avatar_url) ?? null) : null,
    squadName: membership?.squads?.name ?? null,
  };
}
