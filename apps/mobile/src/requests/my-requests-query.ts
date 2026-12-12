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
import type { RequestSummary } from './my-requests';
import { ALL_FILTERS, type MyRequestsFilters } from './my-requests-filters';

/** Bir sayfadaki talep sayısı. Kabul kriterinde sayı yok; Kayıtlarım'la (GNL-1.10) aynı tutuldu. */
export const PAGE_SIZE = 50;

/**
 * gunluk.requests'ten okunan sütunlar. Tür adı request_types, durum adı ve kısa açıklaması
 * request_statuses ilişkisinden gelir (GNL-2.6-T2: "durum isimleri tablodan gelsin").
 */
export const REQUEST_COLUMNS =
  'id, tracking_no, title, status, updated_at, type:request_types(name), ' +
  'status_info:request_statuses(name, description)';

export type RequestRow = {
  id: string;
  tracking_no: string;
  title: string;
  status: string;
  updated_at: string;
  type: { name: string } | null;
  status_info: { name: string; description: string } | null;
};

export type MyRequestsPage = {
  requests: RequestSummary[];
  /** Sonraki sayfa için fetchMyRequests'e verilecek değer; son sayfadaysa null. */
  nextCursor: string | null;
};

export function toSummary(row: RequestRow): RequestSummary {
  // status ve type_id zorunlu, katalog tabloları oturum açan herkese okunur;
  // ilişki boş gelirse veri ya da izin bozuktur.
  if (!row.status_info) {
    throw new Error(`Talep durumu okunamadı: ${row.tracking_no}`);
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
    statusLabel: row.status_info.name,
    statusDescription: row.status_info.description,
    updatedAt: row.updated_at,
  };
}

type MyRequestsOptions = {
  /** Önceki sayfanın `nextCursor` değeri; ilk sayfa için verilmez. */
  cursor?: string | null;
  /**
   * 31 · GNL-2.7-T1: durum ve tür filtresi; verilmezse Tümü. İmleç yalnız aynı filtreyle üretildiği sorguda
   * geçerlidir: filtre değişince liste ilk sayfadan (imleçsiz) yeniden istenir.
   */
  filters?: MyRequestsFilters;
};

/**
 * Oturumdaki kullanıcının taleplerinden bir sayfa getirir (en yeni önce).
 * Hata olursa fırlatır; ekran hata durumunu ve "Tekrar dene"yi gösterir.
 */
export async function fetchMyRequests({
  cursor = null,
  filters = ALL_FILTERS,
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

  // Filtreler sıralamayı değiştirmez; imleç (updated_at, id) filtreli listede de aynı şekilde çalışır.
  if (filters.status !== null) {
    query = query.eq('status', filters.status);
  }
  if (filters.typeId !== null) {
    query = query.eq('type_id', filters.typeId);
  }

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
