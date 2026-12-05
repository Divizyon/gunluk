// Tarihi GG.AA.YYYY biçiminde yazar; cihazın saat dilimine göre.
// Geçersiz tarih gelirse "-" döner.
export function tarihYaz(iso: string): string {
  const tarih = new Date(iso);
  if (Number.isNaN(tarih.getTime())) return '-';
  const gun = String(tarih.getDate()).padStart(2, '0');
  const ay = String(tarih.getMonth() + 1).padStart(2, '0');
  return `${gun}.${ay}.${tarih.getFullYear()}`;
}
