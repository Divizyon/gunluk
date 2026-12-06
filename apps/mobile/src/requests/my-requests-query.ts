// 09 · GNL-2.6-T1 · Taleplerim sorgusu: yalnızca kendi talepleri, en yeni önce, 50'lik imleçle.
// Ekranlar (17 · Taleplerim listesi) yalnızca fetchMyRequests'i çağırır.
//
// Neden user_id filtresi şart: RLS "requests: gorebilen okur" (can_see_request) sorumlulara ve
// "Programım" seçilmiş taleplerde program sorumlularına başkalarının taleplerini de açar.
// RLS tek başına "yalnızca benimkiler" demez; filtreyi biz koyarız (AC1).
//
// Sütunlar divizyon-veri'deki 20261208095000_gunluk_talep_sema.sql migration'ına göre.
// Üretilen DB tipleri henüz yok; satır tipi elle yazıldı, tipler gelince onlarla değiştirilir.

import { supabase } from '../lib/supabase';
import { createCursor, cursorFilter } from './my-requests-cursor';
import { REQUEST_STATUSES, type RequestStatusCode, type RequestSummary } from './my-requests';

/** Bir sayfadaki talep sayısı. Kabul kriterinde sayı yok; Kayıtlarım'la (GNL-1.10) aynı tutuldu. */
export const PAGE_SIZE = 50;

/** gunluk.requests'ten okunan sütunlar; tür adı request_types ilişkisinden gelir. */
export const REQUEST_COLUMNS = 'id, tracking_no, title, status, updated_at, type:request_types(name)';

export type RequestRow = {
  id: string;
  tracking_no: string;
  title: string;
  status: string;
  updated_at: string;
  type: { name: string } | null;
};

export type MyRequestsPage = {
  requests: RequestSummary[];
  /** Sonraki sayfa için fetchMyRequests'e verilecek değer; son sayfadaysa null. */
  nextCursor: string | null;
};

const STATUS_CODES: readonly string[] = REQUEST_STATUSES.map((s) => s.code);

function isStatusCode(value: string): value is RequestStatusCode {
  return STATUS_CODES.includes(value);
}

export function toSummary(row: RequestRow): RequestSummary {
  // Veritabanına yeni bir durum eklenip burası güncellenmezse satır yanlış görünmesin, hata görünsün.
  if (!isStatusCode(row.status)) {
    throw new Error(`Bilinmeyen talep durumu: ${row.status}`);
  }
  // type_id zorunlu ve request_types herkese okunur; ilişki boş gelirse veri ya da izin bozuktur.
  if (!row.type) {
    throw new Error(`Talep türü okunamadı: ${row.tracking_no}`);
  }
  return {
    id: row.id,
    trackingNo: row.tracking_no,
    title: row.title,
    typeName: row.type.name,
    status: row.status,
    updatedAt: row.updated_at,
  };
}

type MyRequestsOptions = {
  /** Önceki sayfanın `nextCursor` değeri; ilk sayfa için verilmez. */
  cursor?: string | null;
};

/**
 * Oturumdaki kullanıcının taleplerinden bir sayfa getirir (en yeni önce).
 * Hata olursa fırlatır; ekran hata durumunu ve "Tekrar dene"yi gösterir.
 */
export async function fetchMyRequests({
  cursor = null,
}: MyRequestsOptions = {}): Promise<MyRequestsPage> {
  // Burada oturum yalnızca "kimin talepleri" filtresi için okunur; yetkiyi RLS korur.
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw sessionError;
  }
  const userId = sessionData.session?.user.id;
  if (!userId) {
    throw new Error('Taleplerim için oturum gerekli.');
  }

  let query = supabase
    .schema('gunluk')
    .from('requests')
    .select(REQUEST_COLUMNS)
    .eq('user_id', userId);

  if (cursor !== null) {
    query = query.or(cursorFilter(cursor));
  }

  // Bir fazlasını isteyip sonraki sayfa olup olmadığını ek sorgu yapmadan anlarız.
  const { data, error } = await query
    .order('updated_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(PAGE_SIZE + 1)
    .overrideTypes<RequestRow[], { merge: false }>();

  if (error) {
    throw error;
  }

  const hasMore = data.length > PAGE_SIZE;
  const page = hasMore ? data.slice(0, PAGE_SIZE) : data;
  const last = page[page.length - 1];

  return {
    requests: page.map(toSummary),
    nextCursor: hasMore && last ? createCursor({ updatedAt: last.updated_at, id: last.id }) : null,
  };
}
