// Tarih ve saati GG.AA.YYYY SS:DD biçiminde yazar; cihazın saat dilimine göre.
// Geçersiz tarih gelirse "-" döner. Yalnız tarih için format-date.ts.
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()} ${hours}:${minutes}`;
}
