// 18 · GNL-2.6-T3 · Talep detayı sorgusu: tek talep, üstlenenlerin adlarıyla.
//
// Görme yetkisini veritabanı korur: RLS "requests: gorebilen okur" (can_see_request) yetkisi olmayana
// satırı hiç döndürmez; o zaman sonuç null olur ve ekran "Talep açılamadı" der (AC: yetkisiz açamaz).
// Burada user_id filtresi bilerek yok: detay, talebi görebilen herkes için aynı ekrandır.
//
// Sütunlar divizyon-veri'deki 20261208095000_gunluk_talep_sema.sql migration'ına göre.
// Üretilen DB tipleri henüz yok; satır tipleri elle yazıldı, tipler gelince onlarla değiştirilir.

import { supabase } from '../lib/supabase';
import type { Audience } from './audience';
import type { RequestDetails } from './my-requests';
import { toSummary, type RequestRow } from './my-requests-query';

/** gunluk.requests'ten detay için okunan sütunlar; tür ve alt tür adları ilişkiden gelir. */
export const REQUEST_DETAIL_COLUMNS =
  'id, user_id, tracking_no, title, status, updated_at, created_at, description, audience, ' +
  'type:request_types(name), status_info:request_statuses(name, description), ' +
  'subtype:request_subtypes(name)';

export type RequestDetailRow = RequestRow & {
  user_id: string;
  created_at: string;
  description: string;
  audience: string;
  subtype: { name: string } | null;
};

export type ClaimerRow = { id: string; name: string; surname: string };

/** Üstlenenin adı okunamazsa yerine gösterilen işaret; ekranın geri kalanı açılmaya devam eder. */
export const UNKNOWN_CLAIMER = '—';

const AUDIENCES: readonly string[] = ['responsible_only', 'program'] satisfies Audience[];

function isAudience(value: string): value is Audience {
  return AUDIENCES.includes(value);
}

// Ekrandaki adres elle değiştirilirse ya da bozuk bir bağlantıyla gelinirse veritabanına
// "geçersiz uuid" hatası yaptırmadan "Talep açılamadı" gösterilir.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isRequestId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

/**
 * Satırı ve üstlenenleri ekranın kullandığı biçime çevirir. Üstlenenler üstlenme sırasıyla gelir;
 * adı okunamayan üstlenen null olarak gelir ve "—" gösterilir.
 */
export function toDetails(
  row: RequestDetailRow,
  claimers: (ClaimerRow | null)[],
  hasFirstReply: boolean,
): RequestDetails {
  if (!isAudience(row.audience)) {
    throw new Error(`Bilinmeyen "Kim görebilir" değeri: ${row.audience}`);
  }
  return {
    ...toSummary(row),
    description: row.description,
    subtypeName: row.subtype?.name ?? null,
    createdAt: row.created_at,
    audience: row.audience,
    claimedBy: claimers.map((c) => (c ? `${c.name} ${c.surname}`.trim() : UNKNOWN_CLAIMER)),
    ownerId: row.user_id,
    hasFirstReply,
  };
}

/**
 * Talebi getirir. Talep yoksa ya da görme yetkisi yoksa null döner.
 * Ağ ya da veritabanı hatasında fırlatır; ekran hata durumunu ve "Tekrar dene"yi gösterir.
 */
export async function fetchRequestDetail(id: string): Promise<RequestDetails | null> {
  if (!isRequestId(id)) {
    return null;
  }

  const { data: row, error } = await supabase
    .schema('gunluk')
    .from('requests')
    .select(REQUEST_DETAIL_COLUMNS)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<RequestDetailRow, { merge: false }>();

  if (error) {
    throw error;
  }
  if (!row) {
    return null;
  }

  // Üstlenenler (request_claims, GNL-3.7-T2): RLS talebi görebilene açar.
  const { data: claims, error: claimsError } = await supabase
    .schema('gunluk')
    .from('request_claims')
    .select('user_id, claimed_at')
    .eq('request_id', id)
    .order('claimed_at', { ascending: true })
    .overrideTypes<{ user_id: string; claimed_at: string }[], { merge: false }>();

  if (claimsError) {
    throw claimsError;
  }

  // Adlar ortak.users'tan (oturum açan herkes okur). Şemalar arası ilişki kurulamadığı için ayrı sorgu.
  const claimerIds = claims.map((c) => c.user_id);
  let claimers: (ClaimerRow | null)[] = [];
  if (claimerIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .schema('ortak')
      .from('users')
      .select('id, name, surname')
      .in('id', claimerIds)
      .overrideTypes<ClaimerRow[], { merge: false }>();

    if (usersError) {
      throw usersError;
    }
    // Üstlenme sırası korunur. Adı okunamayan kişi listeden atlanmaz, yerine "—" gösterilir;
    // bütün ekranı hataya düşürmez (#75 inceleme önerisi). Durum yutulmaz, kaydedilir.
    claimers = claimerIds.map((claimerId) => {
      const user = users.find((u) => u.id === claimerId);
      if (!user) {
        console.error('Üstlenen kişinin adı okunamadı', { requestId: id, claimerId });
        return null;
      }
      return user;
    });
  }

  // İlk yanıt: sahipten başka birinin yazdığı mesaj (veritabanındaki iptal kuralıyla aynı tanım,
  // _apply_transition). Üstlenmek yanıt sayılmaz. RLS mesajları talebi görebilene açar.
  const { data: replies, error: repliesError } = await supabase
    .schema('gunluk')
    .from('request_messages')
    .select('id')
    .eq('request_id', id)
    .neq('sender_id', row.user_id)
    .limit(1)
    .overrideTypes<{ id: string }[], { merge: false }>();

  if (repliesError) {
    throw repliesError;
  }

  return toDetails(row, claimers, replies.length > 0);
}
