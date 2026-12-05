// Kayıtlarım listesinin imleç tabanlı sayfalaması (09 · GNL-1.10-T1, AC6).
// Sıralama: created_at ↓, id ↓. İmleç, bir sayfanın son kaydının bu iki değeridir; sonraki sayfa
// bu kayıttan "daha eski" olanlardır. id, aynı anda oluşturulan iki kaydın sırasını sabitler;
// böylece sayfa sınırında kayıt atlanmaz ya da tekrar etmez.
// entry_date sütunu gelince (divizyon-veri #31) sıralamanın başına eklenir.

export type ImlecDegerleri = {
  /** PostgREST'in döndürdüğü timestamptz metni, olduğu gibi. */
  createdAt: string;
  id: string;
};

const AYIRAC = '|';

/** Sayfanın son kaydından ekrana verilecek opak imleci üretir. */
export function imleciOlustur(degerler: ImlecDegerleri): string {
  return [degerler.createdAt, degerler.id].join(AYIRAC);
}

/** Ekrandan gelen imleci çözer. Biçim bozuksa hata fırlatır; sessizce ilk sayfaya dönülmez. */
export function imleciCoz(imlec: string): ImlecDegerleri {
  const parcalar = imlec.split(AYIRAC);
  const [createdAt, id] = parcalar;
  if (parcalar.length !== 2 || !createdAt || !id || Number.isNaN(Date.parse(createdAt))) {
    throw new Error('Kayıtlarım imleci geçersiz.');
  }
  return { createdAt, id };
}

/** PostgREST değerini tırnaklar; zaman damgasındaki ":", "+" ve "." filtre sözdizimini bozmasın. */
function tirnakla(deger: string): string {
  return `"${deger.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/**
 * İmleçten sonraki (daha eski) kayıtlar için supabase-js `.or()` filtresi:
 *   created_at < C  VEYA  (created_at = C VE id < I)
 */
export function imlecFiltresi(imlec: string): string {
  const { createdAt, id } = imleciCoz(imlec);
  const c = tirnakla(createdAt);
  return [`created_at.lt.${c}`, `and(created_at.eq.${c},id.lt.${tirnakla(id)})`].join(',');
}
