// Kişi adı biçimleri. Büyük harfe çevirirken Türkçe i/ı kuralı elle uygulanır (cihaz Intl desteğine bağlı kalmaz).

function upperFirst(text: string): string {
  const first = Array.from(text.trim())[0] ?? '';
  if (first === 'i') return 'İ';
  if (first === 'ı') return 'I';
  return first.toUpperCase();
}

/** "Sueda", "Kurnaz" -> "Sueda Kurnaz". İkisi de boşsa null (ekran yedek bir ad gösterir). */
export function fullNameOf(name: string, surname: string): string | null {
  const full = `${name} ${surname}`.trim().replace(/\s+/g, ' ');
  return full === '' ? null : full;
}

/** "Sueda", "Kurnaz" -> "SK". Avatar baş harfleri; ad boşsa "?". */
export function initialsOf(name: string, surname: string): string {
  const initials = `${upperFirst(name)}${upperFirst(surname)}`;
  return initials === '' ? '?' : initials;
}

/** "Ömer", "Faruk" -> "Ömer F." (tasarımdaki mentor biçimi). */
export function shortNameOf(name: string, surname: string): string {
  const initial = upperFirst(surname);
  return initial === '' ? name.trim() : `${name.trim()} ${initial}.`;
}
