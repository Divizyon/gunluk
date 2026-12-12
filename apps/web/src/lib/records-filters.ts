// 07 · GNL-3.2-T1 · Kayıt listesinin arama ve filtreleri. Filtreler URL'de tutulur:
//   /records?q=ayşe&squad=3&sprint=2&kind=work_done&from=2026-12-01&to=2026-12-05&page=2
// squad ve kind birden çok kez verilebilir (?kind=work_done&kind=memory).
// Sunucuya özel değil: arama formu (GNL-3.2-T2) da bu dosyayı kullanır.

/** Değerler gunluk.entry_kind'den (20261208130200_gunluk_kayit; interaction ve memory divizyon-veri #84 ile eklendi). Sıra veritabanındaki gibi (GNL-1.3). */
export const RECORD_KINDS = ["work_done", "experience", "interaction", "memory", "learning"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

/** Arama metninin en uzun hali; daha uzunu kesilir. */
export const QUERY_MAX_LENGTH = 100;

export type RecordsFilters = {
  /** Ad soyadda ve kayıt metninde aranır; boşsa null. */
  query: string | null;
  squadIds: number[] | null;
  sprintId: number | null;
  kinds: RecordKind[] | null;
  /** YYYY-MM-DD, İstanbul günü; iki uç dahil. */
  from: string | null;
  to: string | null;
};

export const EMPTY_FILTERS: RecordsFilters = {
  query: null,
  squadIds: null,
  sprintId: null,
  kinds: null,
  from: null,
  to: null,
};

type SearchParams = Record<string, string | string[] | undefined>;

function all(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function first(value: string | string[] | undefined): string | undefined {
  return all(value)[0];
}

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseIds(value: string | string[] | undefined): number[] | null {
  const ids = [...new Set(all(value).map(parseId).filter((id) => id !== null))];
  return ids.length > 0 ? ids : null;
}

function parseKinds(value: string | string[] | undefined): RecordKind[] | null {
  const kinds = RECORD_KINDS.filter((kind) => all(value).includes(kind));
  return kinds.length > 0 ? kinds : null;
}

/** "2026-12-05" gibi gerçek bir günse aynen döner, değilse null (ör. "2026-02-30"). */
function parseDate(value: string | string[] | undefined): string | null {
  const raw = first(value);
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw) ? raw : null;
}

function parseQuery(value: string | string[] | undefined): string | null {
  const query = (first(value) ?? "").trim().slice(0, QUERY_MAX_LENGTH);
  return query === "" ? null : query;
}

/** URL'deki filtreleri okur. Geçersiz değerler yok sayılır; liste hata vermek yerine o filtre olmadan açılır. */
export function parseRecordsFilters(params: SearchParams): RecordsFilters {
  const sprintId = first(params.sprint);
  return {
    query: parseQuery(params.q),
    squadIds: parseIds(params.squad),
    sprintId: sprintId === undefined ? null : parseId(sprintId),
    kinds: parseKinds(params.kind),
    from: parseDate(params.from),
    to: parseDate(params.to),
  };
}

export function hasActiveFilters(filters: RecordsFilters): boolean {
  return Object.values(filters).some((value) => value !== null);
}

/** Filtreleri ve sayfayı URL sorgusuna çevirir. 1. sayfa ve boş filtreler yazılmaz. */
export function recordsSearchParams(filters: RecordsFilters, page = 1): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  filters.squadIds?.forEach((id) => params.append("squad", String(id)));
  if (filters.sprintId !== null) params.set("sprint", String(filters.sprintId));
  filters.kinds?.forEach((kind) => params.append("kind", kind));
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (page > 1) params.set("page", String(page));
  return params;
}
