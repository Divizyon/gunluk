// 09 · GNL-1.10-T1 · Kayıtlarım sorgusu: yalnızca kendi kayıtları, en yeni önce, 50'lik imleçle.
// Ekranlar (20 · Kayıtlarım listesi) yalnızca fetchMyRecords'u çağırır.
//
// Neden user_id filtresi şart: RLS "entries: okur" politikası başkalarının Program kayıtlarını
// da açar (GNL-1.8). RLS tek başına "yalnızca benimkiler" demez; filtreyi biz koyarız (AC1).
//
// Sütunlar divizyon-veri'de birleşmiş migration'lara göre. Henüz olmayanlar:
//   entry_date (divizyon-veri #31): gelince sıralamanın başına eklenir; şimdilik gün created_at'ten.
//   deleted_at (GNL-1.13): gelince .is('deleted_at', null) eklenir.

import { supabase } from '../lib/supabase';
import { RECORD_KINDS, type RecordKind, type RecordPage, type RecordSummary } from './record-types';
import { createCursor, cursorFilter } from './my-records-cursor';

/** Bir sayfadaki kayıt sayısı (GNL-1.10 AC6). */
export const PAGE_SIZE = 50;

/**
 * gunluk.entries'ten okunan sütunlar (K-09). visibility bilerek yok: PO revizyonuyla (6 Aralık)
 * kolon kaldırılıyor; seçilmediği için sorgu migration'dan önce de sonra da çalışır.
 */
export type RecordRow = {
  id: string;
  created_at: string;
  kind: RecordKind;
  body: string;
  /** divizyon-veri #91 (GNL-1.12-T1) ile gelir; o migration dev'e uygulanana kadar satırda yok. */
  edited_at?: string | null;
};

/**
 * Tüm kolonlar: edited_at (#91) dev'e uygulanınca kendiliğinden gelir, öncesinde sorgu hata vermez.
 * Açık liste ('id, created_at, kind, body, edited_at') kolon dev'de yokken 42703 ile düşer; #91 dev'e
 * uygulandıktan sonra açık listeye dönülebilir.
 */
export const RECORD_COLUMNS: string = '*';

/** Türkiye 2016'dan beri yaz saati uygulamıyor: İstanbul her zaman UTC+3. */
const ISTANBUL_OFFSET_MS = 3 * 60 * 60 * 1000;

/** "2026-12-05T22:30:00+00:00" → "2026-12-06" (İstanbul günü). */
export function istanbulDate(timestamp: string): string {
  const ms = Date.parse(timestamp);
  if (Number.isNaN(ms)) {
    throw new Error('Kayıt zamanı okunamadı.');
  }
  return new Date(ms + ISTANBUL_OFFSET_MS).toISOString().slice(0, 10);
}

export function toSummary(row: RecordRow): RecordSummary {
  // Veritabanına yeni bir tür eklenip RECORD_KINDS güncellenmezse bütün liste düşmesin: hata kaydedilir,
  // kart yine gösterilir, etiket yerine türün kendisi yazar (kindLabel). Web panelindeki davranışla aynı.
  if (!RECORD_KINDS.includes(row.kind)) {
    console.error('Kayıtlarım: bilinmeyen kayıt türü', row.kind);
  }
  return {
    id: row.id,
    recordDate: istanbulDate(row.created_at),
    createdAt: row.created_at,
    // Program günü sırası ortak veride program günleri gelince eklenecek (GNL-1.2); şimdilik gösterilmez.
    programDay: null,
    kind: row.kind,
    body: row.body,
    editedAt: row.edited_at ?? null,
  };
}

type MyRecordsOptions = {
  /** Önceki sayfanın `nextCursor` değeri; ilk sayfa için verilmez. */
  cursor?: string | null;
  /**
   * Yalnız bu türdeki kayıtlar (34 · GNL-1.11-T1, AC2). Verilmezse ya da null ise bütün türler ("Tümü").
   * Sayfalama filtreyle birlikte çalışır: imleç, aynı filtreyle alınmış bir önceki sayfanın imleci olmalı.
   * Ekran türü değiştirince imleci sıfırlayıp ilk sayfadan başlar (35 · GNL-1.11-T2).
   */
  kind?: RecordKind | null;
};

/**
 * Oturumdaki kullanıcının kayıtlarından bir sayfa getirir.
 * Hata olursa fırlatır; ekran hata durumunu ve "Tekrar dene"yi gösterir.
 */
export async function fetchMyRecords({ cursor = null, kind = null }: MyRecordsOptions = {}): Promise<RecordPage> {
  // Bilinmeyen tür sessizce "Tümü"ye dönmesin; tip dışı bir değer gelirse hata görünsün.
  if (kind !== null && !RECORD_KINDS.includes(kind)) {
    throw new Error(`Bilinmeyen kayıt türü: ${String(kind)}`);
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    throw sessionError;
  }
  const userId = sessionData.session?.user.id;
  if (!userId) {
    throw new Error('Kayıtlarım için oturum gerekli.');
  }

  let query = supabase
    .schema('gunluk')
    .from('entries')
    .select(RECORD_COLUMNS)
    .eq('user_id', userId);

  // Tür filtresi (GNL-1.11, AC2). Sıralama ve imleç aynı kalır; filtre yalnız hangi satırların sayılacağını daraltır.
  if (kind !== null) {
    query = query.eq('kind', kind);
  }

  if (cursor !== null) {
    query = query.or(cursorFilter(cursor));
  }

  // Bir fazlasını isteyip sonraki sayfa olup olmadığını ek sorgu yapmadan anlarız.
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(PAGE_SIZE + 1)
    .overrideTypes<RecordRow[], { merge: false }>();

  if (error) {
    throw error;
  }

  const hasMore = data.length > PAGE_SIZE;
  const page = hasMore ? data.slice(0, PAGE_SIZE) : data;
  const last = page[page.length - 1];

  return {
    records: page.map(toSummary),
    nextCursor: hasMore && last ? createCursor({ createdAt: last.created_at, id: last.id }) : null,
  };
}
