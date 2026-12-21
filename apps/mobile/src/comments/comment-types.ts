// Yorum prototipi (yerel tasarım çalışması): veritabanında yorum tablosu yok, yorumlar yalnız ekranda tutulur.
// Kalıcı olması için divizyon-veri'de tablo + RLS ve onaylı bir task gerekir.

export type EntryComment = {
  id: string;
  authorName: string;
  initials: string;
  own: boolean;
  /** Yorumu kaydın sahibi yazdı. */
  author: boolean;
  body: string;
  /** Oluşturulma anı (ms). */
  createdAt: number;
};

export const COMMENT_MAX_LENGTH = 500;

/** "şimdi", "5 dk", "3 sa", "2 g": yorum satırında adın yanında. */
export function formatCommentAge(createdAt: number, now: number): string {
  const minutes = Math.floor((now - createdAt) / 60000);
  if (minutes < 1) return 'şimdi';
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} sa`;
  return `${Math.floor(hours / 24)} g`;
}

/**
 * Prototipte detay boş görünmesin diye örnek yorumlar (uydurma adlar, gerçek kişi değil). Bakan kaydın sahibiyse
 * son yorum onun kendi yanıtı, değilse kayıt sahibinin yanıtı olur; renkli kutu iki durumda da görünsün.
 */
export function sampleComments(now: number, viewerIsOwner: boolean, ownInitials: string): EntryComment[] {
  const reply: EntryComment = viewerIsOwner
    ? { id: 'sample-3', authorName: 'Sen', initials: ownInitials, own: true, author: true, body: 'Teşekkürler! Ekran kaydını akşam paylaşırım.', createdAt: now - 3 * 60000 }
    : { id: 'sample-3', authorName: 'Kayıt sahibi', initials: 'KS', own: false, author: true, body: 'Teşekkürler! Ekran kaydını akşam paylaşırım.', createdAt: now - 3 * 60000 };
  return [
    {
      id: 'sample-1',
      authorName: 'Deniz Aras',
      initials: 'DA',
      own: false,
      author: false,
      body: 'Çok güzel anlatmışsın, demo kısmını ben de merak ediyordum. Ekran kaydı da paylaşır mısın?',
      createdAt: now - 42 * 60000,
    },
    {
      id: 'sample-2',
      authorName: 'Ece Yalın',
      initials: 'EY',
      own: false,
      author: false,
      body: 'Geri bildirimleri toplarken bana da yaz, birlikte bakalım.',
      createdAt: now - 8 * 60000,
    },
    reply,
  ];
}
