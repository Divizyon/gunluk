// 12 · GNL-2.1-T4 · Talep formunun tür ve alt tür listesi tablodan gelir (AC2).
// Pasife alınan tür ve alt tür listede görünmez (tablolar silinmez, pasife alınır).
// Sıra sort_order'a göre; admin panelden değiştirir.
//
// Sütunlar divizyon-veri'deki 20261208095000_gunluk_talep_sema.sql'e göre. Okuma politikası:
// "request_types: okur" ve "request_subtypes: okur" (oturum açan herkes).
// Üretilen DB tipleri henüz yok; satır tipi elle yazıldı, tipler gelince onlarla değiştirilir.

import { supabase } from '../lib/supabase';
import type { RequestType } from './request-types';

export const REQUEST_TYPE_COLUMNS =
  'id, code, name, sort_order, is_active, subtypes:request_subtypes(id, name, sort_order, is_active)';

export type RequestSubtypeRow = {
  id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
};

export type RequestTypeRow = {
  id: string;
  code: string;
  name: string;
  sort_order: number;
  is_active: boolean;
  subtypes: RequestSubtypeRow[] | null;
};

function compareBySortOrder(a: { sort_order: number; name: string }, b: { sort_order: number; name: string }) {
  return a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'tr');
}

/** Tablo satırlarını forma çevirir: yalnız aktifler, sort_order'a göre. */
export function toRequestTypes(rows: RequestTypeRow[]): RequestType[] {
  return rows
    .filter((type) => type.is_active)
    .sort(compareBySortOrder)
    .map((type) => ({
      id: type.id,
      code: type.code,
      name: type.name,
      subtypes: (type.subtypes ?? [])
        .filter((subtype) => subtype.is_active)
        .sort(compareBySortOrder)
        .map((subtype) => ({ id: subtype.id, name: subtype.name })),
    }));
}

/**
 * Aktif talep türlerini alt türleriyle getirir.
 * Hata olursa fırlatır; ekran kullanıcıya iç ayrıntı içermeyen mesaj ve "Tekrar dene" gösterir.
 */
export async function fetchRequestTypes(): Promise<RequestType[]> {
  const { data, error } = await supabase
    .schema('gunluk')
    .from('request_types')
    .select(REQUEST_TYPE_COLUMNS)
    .eq('is_active', true)
    .overrideTypes<RequestTypeRow[], { merge: false }>();

  if (error) {
    throw error;
  }
  return toRequestTypes(data);
}
