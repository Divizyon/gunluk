// 31 · GNL-2.7-T1 · Taleplerim listesinin durum ve tür filtresi.
//
// İki filtrede de varsayılan "Tümü" (null); ikisi birlikte "ve" ile çalışır (AC1, AC2).
// Seçenekler tablolardan okunur, koda yazılmaz: tabloya yeni bir tür ya da durum eklenince filtrede kendiliğinden
// çıkar ("Neden: Durum ve tür listesi değişebilir; değişince kod değişmesin").
// Sorgu tarafı my-requests-query.ts'de (fetchMyRequests'in filters seçeneği).

import { supabase } from '../lib/supabase';

export type MyRequestsFilters = {
  /** gunluk.request_statuses.code; null: Tümü. */
  status: string | null;
  /** gunluk.request_types.id; null: Tümü. */
  typeId: string | null;
};

export const ALL_FILTERS: MyRequestsFilters = { status: null, typeId: null };

export type FilterOption = { value: string; label: string };

export type MyRequestsFilterOptions = {
  statuses: FilterOption[];
  types: FilterOption[];
};

export function isFiltered(filters: MyRequestsFilters): boolean {
  return filters.status !== null || filters.typeId !== null;
}

export function sameFilters(a: MyRequestsFilters, b: MyRequestsFilters): boolean {
  return a.status === b.status && a.typeId === b.typeId;
}

type StatusRow = { code: string; name: string };
type TypeRow = { id: string; name: string };

/**
 * Filtre seçenekleri: durumlar ve türler, tablodaki sırayla (sort_order, sonra ad).
 * Pasif türler de listelenir: kullanıcının eski talepleri pasife alınmış bir türde olabilir.
 * İki tablo da oturum açan herkese okunur (RLS "okur" politikaları).
 * Hata olursa fırlatır.
 */
export async function fetchMyRequestsFilterOptions(): Promise<MyRequestsFilterOptions> {
  const [statusesResult, typesResult] = await Promise.all([
    supabase
      .schema('gunluk')
      .from('request_statuses')
      .select('code, name')
      .order('sort_order')
      .overrideTypes<StatusRow[], { merge: false }>(),
    supabase
      .schema('gunluk')
      .from('request_types')
      .select('id, name')
      .order('sort_order')
      .order('name')
      .overrideTypes<TypeRow[], { merge: false }>(),
  ]);

  if (statusesResult.error) {
    throw statusesResult.error;
  }
  if (typesResult.error) {
    throw typesResult.error;
  }

  return {
    statuses: statusesResult.data.map((row) => ({
      value: row.code,
      label: row.name,
    })),
    types: typesResult.data.map((row) => ({ value: row.id, label: row.name })),
  };
}
