// Kayıtlarım listesinin imleç tabanlı sayfalaması (09 · GNL-1.10-T1, AC6).
// Sıralama: created_at ↓, id ↓. İmleç, bir sayfanın son kaydının bu iki değeridir; sonraki sayfa
// bu kayıttan "daha eski" olanlardır. id, aynı anda oluşturulan iki kaydın sırasını sabitler;
// böylece sayfa sınırında kayıt atlanmaz ya da tekrar etmez.
// entry_date sütunu gelince (divizyon-veri #31) sıralamanın başına eklenir.

export type CursorValues = {
  /** PostgREST'in döndürdüğü timestamptz metni, olduğu gibi. */
  createdAt: string;
  id: string;
};

const SEPARATOR = '|';

/** Sayfanın son kaydından ekrana verilecek opak imleci üretir. */
export function createCursor(values: CursorValues): string {
  return [values.createdAt, values.id].join(SEPARATOR);
}

/** Ekrandan gelen imleci çözer. Biçim bozuksa hata fırlatır; sessizce ilk sayfaya dönülmez. */
export function parseCursor(cursor: string): CursorValues {
  const parts = cursor.split(SEPARATOR);
  const [createdAt, id] = parts;
  if (parts.length !== 2 || !createdAt || !id || Number.isNaN(Date.parse(createdAt))) {
    throw new Error('Kayıtlarım imleci geçersiz.');
  }
  return { createdAt, id };
}

/** PostgREST değerini tırnaklar; zaman damgasındaki ":", "+" ve "." filtre sözdizimini bozmasın. */
function quote(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/**
 * İmleçten sonraki (daha eski) kayıtlar için supabase-js `.or()` filtresi:
 *   created_at < C  VEYA  (created_at = C VE id < I)
 */
export function cursorFilter(cursor: string): string {
  const { createdAt, id } = parseCursor(cursor);
  const c = quote(createdAt);
  return [`created_at.lt.${c}`, `and(created_at.eq.${c},id.lt.${quote(id)})`].join(',');
}
