// Profil ekranı verisi (tasarım: "Profil"): ad, Günlük rolü, squad ve mentor. Hepsi oturum açan herkese okunur
// (ortak.users, ortak.squads, ortak.squad_members; rolü kişinin kendi satırı).

import { fullNameOf, shortNameOf } from '../lib/person-name';
import { supabase } from '../lib/supabase';

export type ProfileInfo = {
  name: string;
  surname: string;
  /** "Sueda Kurnaz"; ortak.users'ta bulunamazsa null. */
  fullName: string | null;
  /** Günlük uygulamasındaki rol adı, örn. "Katılımcı". */
  roleName: string | null;
  squadName: string | null;
  /** "Ömer F." biçiminde squad'ın mentoru. */
  mentorName: string | null;
};

type UserRow = { name: string; surname: string };
type RoleRow = { roles: { app_id: string; name: string } | null };
type SquadRow = { squad_id: number; member_role: 'uye' | 'mentor'; squads: { name: string } | null };
type MentorRow = { users: { name: string; surname: string } | null };

export async function fetchProfile(): Promise<ProfileInfo> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const me = sessionData.session?.user.id;
  if (!me) throw new Error('Profil için oturum gerekli.');

  const ortak = () => supabase.schema('ortak');

  const [userResult, rolesResult, squadResult] = await Promise.all([
    ortak().from('users').select('name, surname').eq('id', me).maybeSingle<UserRow>(),
    ortak()
      .from('user_roles')
      .select('roles(app_id, name)')
      .eq('user_id', me)
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .overrideTypes<RoleRow[], { merge: false }>(),
    ortak()
      .from('squad_members')
      .select('squad_id, member_role, squads(name)')
      .eq('user_id', me)
      .is('left_on', null)
      .overrideTypes<SquadRow[], { merge: false }>(),
  ]);
  if (userResult.error) throw userResult.error;
  if (rolesResult.error) throw rolesResult.error;
  if (squadResult.error) throw squadResult.error;

  const user = userResult.data;
  const roleName = rolesResult.data.find((row) => row.roles?.app_id === 'gunluk')?.roles?.name ?? null;
  // Üye olduğu squad, mentor olduğu squad'dan önce gelir.
  const squad = [...squadResult.data].sort((a, b) => (a.member_role === 'uye' ? -1 : 1) - (b.member_role === 'uye' ? -1 : 1))[0];

  let mentorName: string | null = null;
  if (squad) {
    const { data, error } = await ortak()
      .from('squad_members')
      .select('users(name, surname)')
      .eq('squad_id', squad.squad_id)
      .eq('member_role', 'mentor')
      .is('left_on', null)
      .limit(1)
      .overrideTypes<MentorRow[], { merge: false }>();
    if (error) throw error;
    const mentor = data[0]?.users;
    mentorName = mentor ? shortNameOf(mentor.name, mentor.surname) : null;
  }

  return {
    name: user?.name ?? '',
    surname: user?.surname ?? '',
    fullName: user ? fullNameOf(user.name, user.surname) : null,
    roleName,
    squadName: squad?.squads?.name ?? null,
    mentorName,
  };
}
