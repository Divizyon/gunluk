// Tarihi GG.AA.YYYY biçiminde yazar; cihazın saat dilimine göre.
// Geçersiz tarih gelirse "-" döner.
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}
