// 04 · GNL-1.3-T1 (revize, 20 Aralık): kayıt türü üçe indi. Veritabanı (gunluk.entry_kind) hâlâ beş değer tutar;
// eski kayıtlar yeni gruplarda görünsün diye okurken eşlenir: Anı → Etkileşim ve anı, Öğrenme → Deneyim ve öğrenme.
// Saf fonksiyonlar (node --test ile çalışır); React Native ya da veritabanına bağlı değildir.

/**
 * Etkileşim ve anı, Deneyim ve öğrenme, Yapılan iş veya faaliyet. Veritabanı değerleri aynı (interaction,
 * experience, work_done). Tanım burada durur ki bu dosya React Native'e bağlı olmadan test edilebilsin;
 * record-types.ts yeniden dışa aktarır.
 */
export const RECORD_KINDS = ['interaction', 'experience', 'work_done'] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

/** Veritabanında duran ama yeni kayıtta seçilemeyen eski türler ve girdikleri grup. */
const LEGACY_KINDS: Readonly<Record<string, RecordKind>> = {
  memory: 'interaction',
  learning: 'experience',
};

/** Veritabanından gelen türü uygulamadaki üç türden birine çevirir; tanınmayan değerde null. */
export function normalizeKind(raw: string): RecordKind | null {
  if ((RECORD_KINDS as readonly string[]).includes(raw)) return raw as RecordKind;
  return LEGACY_KINDS[raw] ?? null;
}

/** Bir türü süzerken sorgulanacak veritabanı değerleri: yeni türün kendisi ve ona eşlenen eski türler. */
export function storedKinds(kind: RecordKind): string[] {
  const legacy = Object.entries(LEGACY_KINDS)
    .filter(([, target]) => target === kind)
    .map(([stored]) => stored);
  return [kind, ...legacy];
}
