// Talep formunun kullandığı tipler ve sınırlar tek yerde durur.
// Tür ve alt tür listesi koda yazılmaz, gunluk.request_types / request_subtypes tablolarından okunur
// (GNL-2.1-T1, AC2): bkz. request-types-query.ts.

export type RequestSubtype = {
  id: string;
  name: string;
};

export type RequestType = {
  // request_types.id (uuid)
  id: string;
  // request_types.code, örn. project_proposal. Ekranda gösterilmez; türe özel davranış buna bakar.
  code: string;
  name: string;
  // Alt türü olmayan türde boş dizi: formda "Alt tür" alanı hiç görünmez.
  subtypes: RequestSubtype[];
};

// Veritabanındaki sınırlarla aynı (gunluk.requests: title ≤ 120, description ≤ 3000).
export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 3000;

