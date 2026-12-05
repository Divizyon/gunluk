// Kayıtlarım listesinin imleç tabanlı sayfalaması (09 · GNL-1.10-T1, AC6).
// Sıralama: entry_date ↓, created_at ↓, id ↓ (gunluk.entries_user_date_idx ile aynı).
// İmleç, bir sayfanın son kaydının bu üç değeridir; sonraki sayfa bu kayıttan "daha eski" olanlardır.
// id, aynı anda oluşturulan iki kaydın sırasını sabitler; böylece sayfa sınırında kayıt atlanmaz ya da tekrar etmez.

export type ImlecDegerleri = {
  /** YYYY-MM-DD */
  entryDate: string;
  /** PostgREST'in döndürdüğü timestamptz metni, olduğu gibi. */
  createdAt: string;
  id: string;
};

const AYIRAC = '|';
const TARIH = /^\d{4}-\d{2}-\d{2}$/;

/** Sayfanın son kaydından ekrana verilecek opak imleci üretir. */
export function imleciOlustur(degerler: ImlecDegerleri): string {
  return [degerler.entryDate, degerler.createdAt, degerler.id].join(AYIRAC);
}

/** Ekrandan gelen imleci çözer. Biçim bozuksa hata fırlatır; sessizce ilk sayfaya dönülmez. */
export function imleciCoz(imlec: string): ImlecDegerleri {
  const parcalar = imlec.split(AYIRAC);
  const [entryDate, createdAt, id] = parcalar;
  if (parcalar.length !== 3 || !entryDate || !createdAt || !id || !TARIH.test(entryDate)) {
    throw new Error('Kayıtlarım imleci geçersiz.');
  }
  return { entryDate, createdAt, id };
}

/** PostgREST değerini tırnaklar; zaman damgasındaki ":", "+" ve "." filtre sözdizimini bozmasın. */
function tirnakla(deger: string): string {
  return `"${deger.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/**
 * İmleçten sonraki (daha eski) kayıtlar için supabase-js `.or()` filtresi:
 *   entry_date < D
 *   VEYA (entry_date = D VE created_at < C)
 *   VEYA (entry_date = D VE created_at = C VE id < I)
 */
export function imlecFiltresi(imlec: string): string {
  const { entryDate, createdAt, id } = imleciCoz(imlec);
  const d = tirnakla(entryDate);
  const c = tirnakla(createdAt);
  const i = tirnakla(id);
  return [
    `entry_date.lt.${d}`,
    `and(entry_date.eq.${d},created_at.lt.${c})`,
    `and(entry_date.eq.${d},created_at.eq.${c},id.lt.${i})`,
  ].join(',');
}
