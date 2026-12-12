// Taleplerim listesinin imleç tabanlı sayfalaması (09 · GNL-2.6-T1).
// Sıralama: updated_at ↓, id ↓ (satırda görünen tarih "son güncelleme"; GNL-2.6 AC2).
// İmleç, bir sayfanın son talebinin bu iki değeridir; sonraki sayfa bu talepten "daha eski" olanlardır.
// id, aynı anda güncellenen iki talebin sırasını sabitler; sayfa sınırında talep atlanmaz ya da tekrar etmez.
// Not: updated_at değişebilen bir alan. Kullanıcı sayfalar arasında gezinirken bir talep güncellenirse
// listenin başına taşınır; yenileyince (ilk sayfadan yükleyince) doğru sıra gelir.

export type CursorValues = {
  /** PostgREST'in döndürdüğü timestamptz metni, olduğu gibi. */
  updatedAt: string;
  id: string;
};

const SEPARATOR = '|';

/** Sayfanın son talebinden ekrana verilecek opak imleci üretir. */
export function createCursor(values: CursorValues): string {
  return [values.updatedAt, values.id].join(SEPARATOR);
}

/** Ekrandan gelen imleci çözer. Biçim bozuksa hata fırlatır; sessizce ilk sayfaya dönülmez. */
export function parseCursor(cursor: string): CursorValues {
  const parts = cursor.split(SEPARATOR);
  const [updatedAt, id] = parts;
  if (parts.length !== 2 || !updatedAt || !id || Number.isNaN(Date.parse(updatedAt))) {
    throw new Error('Taleplerim imleci geçersiz.');
  }
  return { updatedAt, id };
}

/** PostgREST değerini tırnaklar; zaman damgasındaki ":", "+" ve "." filtre sözdizimini bozmasın. */
function quote(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/**
 * İmleçten sonraki (daha eski) talepler için supabase-js `.or()` filtresi:
 *   updated_at < U  VEYA  (updated_at = U VE id < I)
 */
export function cursorFilter(cursor: string): string {
  const { updatedAt, id } = parseCursor(cursor);
  const u = quote(updatedAt);
  return [`updated_at.lt.${u}`, `and(updated_at.eq.${u},id.lt.${quote(id)})`].join(',');
}
