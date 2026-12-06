// Akış sorgusu (tasarım: "Akış"). Programa kayıtlı herkes her kaydı okur (GNL-1.8, PO revizesi 6 Aralık); RLS buna
// izin verir. Segment (Hepsi / Ekibim / Benim) filtreyi bizim koyduğumuz bir daraltmadır, yetki değildir.
// Kayıt yazarının adı ve squad'ı ortak.users / ortak.squad_members'tan ayrı sorguyla alınır
// (PostgREST şemalar arası ilişki kuramaz).

import { fullNameOf } from '../lib/person-name';
import { supabase } from '../lib/supabase';
import { ENTRY_KINDS, type EntryKind } from '../records/record-kinds';

export type FeedScope = 'all' | 'squad' | 'mine';

export type FeedEntry = {
  id: string;
  /** Oluşturulma anı, ISO 8601 (UTC). */
  createdAt: string;
  kind: EntryKind;
  body: string;
  /** Yazarın adı; ortak.users'ta bulunamazsa null. */
  authorName: string | null;
  authorInitials: { name: string; surname: string };
  squadName: string | null;
  isMine: boolean;
};

/** Akışta bir seferde gösterilen en yeni kayıt sayısı (sayfalama ayrı iş). */
export const FEED_LIMIT = 50;

type EntryRow = { id: string; user_id: string; created_at: string; kind: string; body: string };
type UserRow = { id: string; name: string; surname: string };
type MembershipRow = {
  user_id: string;
  squad_id: number;
  member_role: 'uye' | 'mentor';
  squads: { name: string } | null;
};

const KNOWN_KINDS: readonly string[] = ENTRY_KINDS.map((kind) => kind.value);

async function currentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const userId = data.session?.user.id;
  if (!userId) throw new Error('Akış için oturum gerekli.');
  return userId;
}

/** Verilen kişilerin sürmekte olan (left_on boş) squad üyelikleri. */
async function fetchMemberships(userIds: string[]): Promise<MembershipRow[]> {
  if (userIds.length === 0) return [];
  const { data, error } = await supabase
    .schema('ortak')
    .from('squad_members')
    .select('user_id, squad_id, member_role, squads(name)')
    .in('user_id', userIds)
    .is('left_on', null)
    .overrideTypes<MembershipRow[], { merge: false }>();
  if (error) throw error;
  return data;
}

/** "Ekibim": oturumdaki kullanıcının squad'larındaki herkes (üye ve mentor). Squad'ı yoksa boş. */
async function fetchSquadmateIds(me: string): Promise<string[]> {
  const mine = await fetchMemberships([me]);
  const squadIds = [...new Set(mine.map((membership) => membership.squad_id))];
  if (squadIds.length === 0) return [];
  const { data, error } = await supabase
    .schema('ortak')
    .from('squad_members')
    .select('user_id')
    .in('squad_id', squadIds)
    .is('left_on', null)
    .overrideTypes<{ user_id: string }[], { merge: false }>();
  if (error) throw error;
  return [...new Set(data.map((row) => row.user_id))];
}

export async function fetchFeed(scope: FeedScope): Promise<FeedEntry[]> {
  const me = await currentUserId();

  let query = supabase.schema('gunluk').from('entries').select('id, user_id, created_at, kind, body');
  if (scope === 'mine') {
    query = query.eq('user_id', me);
  } else if (scope === 'squad') {
    const squadmateIds = await fetchSquadmateIds(me);
    if (squadmateIds.length === 0) return [];
    query = query.in('user_id', squadmateIds);
  }

  const { data: rows, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(FEED_LIMIT)
    .overrideTypes<EntryRow[], { merge: false }>();
  if (error) throw error;
  if (rows.length === 0) return [];

  const authorIds = [...new Set(rows.map((row) => row.user_id))];
  const [usersResult, memberships] = await Promise.all([
    supabase
      .schema('ortak')
      .from('users')
      .select('id, name, surname')
      .in('id', authorIds)
      .overrideTypes<UserRow[], { merge: false }>(),
    fetchMemberships(authorIds),
  ]);
  if (usersResult.error) throw usersResult.error;

  const users = new Map(usersResult.data.map((user) => [user.id, user]));
  // Üye olduğu squad, mentor olduğu squad'dan önce gelir.
  const squadNames = new Map<string, string>();
  for (const membership of [...memberships].sort((a, b) => (a.member_role === 'uye' ? -1 : 1) - (b.member_role === 'uye' ? -1 : 1))) {
    if (membership.squads && !squadNames.has(membership.user_id)) {
      squadNames.set(membership.user_id, membership.squads.name);
    }
  }

  const entries: FeedEntry[] = [];
  for (const row of rows) {
    // Bilinmeyen bir tür gelirse kart boş görünmesin; satır atlanır, durum kaydedilir.
    if (!KNOWN_KINDS.includes(row.kind)) {
      console.error(`Akış: bilinmeyen kayıt türü atlandı (${row.kind})`);
      continue;
    }
    const author = users.get(row.user_id);
    entries.push({
      id: row.id,
      createdAt: row.created_at,
      kind: row.kind as EntryKind,
      body: row.body,
      authorName: author ? fullNameOf(author.name, author.surname) : null,
      authorInitials: { name: author?.name ?? '', surname: author?.surname ?? '' },
      squadName: squadNames.get(row.user_id) ?? null,
      isMine: row.user_id === me,
    });
  }
  return entries;
}
