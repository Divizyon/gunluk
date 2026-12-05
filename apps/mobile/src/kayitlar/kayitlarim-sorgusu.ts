// 09 · GNL-1.10-T1 · Kayıtlarım sorgusu: yalnızca kendi kayıtları, en yeni önce, 50'lik imleçle.
// Ekranlar (20 · Kayıtlarım listesi) yalnızca kayitlarimiGetir'i çağırır.
//
// Neden user_id filtresi şart: RLS "entries: okur" politikası başkalarının Program kayıtlarını
// da açar (GNL-1.8). RLS tek başına "yalnızca benimkiler" demez; filtreyi biz koyarız (AC1).
//
// Sütunlar divizyon-veri'de birleşmiş migration'lara göre. Henüz olmayanlar:
//   entry_date (divizyon-veri #31): gelince sıralamanın başına eklenir; şimdilik gün created_at'ten.
//   deleted_at (GNL-1.13): gelince .is('deleted_at', null) eklenir.

import { supabase } from '../lib/supabase';
import type { Gorunurluk, KayitOzeti, KayitSayfasi, KayitTuru } from './kayit-tipleri';
import { imlecFiltresi, imleciOlustur } from './kayitlarim-imleci';

/** Bir sayfadaki kayıt sayısı (GNL-1.10 AC6). */
export const SAYFA_BOYUTU = 50;

/** gunluk.entries'ten okunan sütunlar. Adlar K-09 gereği İngilizce. */
export type KayitSatiri = {
  id: string;
  created_at: string;
  kind: 'work_done' | 'experience' | 'learning';
  visibility: 'people' | 'squad' | 'program';
  body: string;
};

export const KAYIT_SUTUNLARI = 'id, created_at, kind, visibility, body';

const TUR_ESLEMESI: Record<KayitSatiri['kind'], KayitTuru> = {
  work_done: 'gunun_isi',
  experience: 'deneyim',
  learning: 'kazanim',
};

const GORUNURLUK_ESLEMESI: Record<KayitSatiri['visibility'], Gorunurluk> = {
  people: 'kisi',
  squad: 'squad',
  program: 'program',
};

/** Türkiye 2016'dan beri yaz saati uygulamıyor: İstanbul her zaman UTC+3. */
const ISTANBUL_FARKI_MS = 3 * 60 * 60 * 1000;

/** "2026-12-05T22:30:00+00:00" → "2026-12-06" (İstanbul günü). */
export function istanbulGunu(zamanDamgasi: string): string {
  const an = Date.parse(zamanDamgasi);
  if (Number.isNaN(an)) {
    throw new Error('Kayıt zamanı okunamadı.');
  }
  return new Date(an + ISTANBUL_FARKI_MS).toISOString().slice(0, 10);
}

export function ozeteCevir(satir: KayitSatiri): KayitOzeti {
  const tur = TUR_ESLEMESI[satir.kind];
  const gorunurluk = GORUNURLUK_ESLEMESI[satir.visibility];
  // Veritabanına yeni bir değer eklenip burası güncellenmezse kart boş kalmasın, hata görünsün.
  if (!tur || !gorunurluk) {
    throw new Error(`Bilinmeyen kayıt değeri: ${satir.kind} / ${satir.visibility}`);
  }
  return {
    id: satir.id,
    kayitTarihi: istanbulGunu(satir.created_at),
    olusturulma: satir.created_at,
    // Program günü sırası ortak veride program günleri gelince eklenecek (GNL-1.2); şimdilik gösterilmez.
    programGunu: null,
    tur,
    gorunurluk,
    metin: satir.body,
  };
}

type KayitlarimSecenekleri = {
  /** Önceki sayfanın `sonrakiImlec` değeri; ilk sayfa için verilmez. */
  imlec?: string | null;
};

/**
 * Oturumdaki kullanıcının kayıtlarından bir sayfa getirir.
 * Hata olursa fırlatır; ekran hata durumunu ve "Tekrar dene"yi gösterir.
 */
export async function kayitlarimiGetir({
  imlec = null,
}: KayitlarimSecenekleri = {}): Promise<KayitSayfasi> {
  const { data: oturumVerisi, error: oturumHatasi } = await supabase.auth.getSession();
  if (oturumHatasi) {
    throw oturumHatasi;
  }
  const kullaniciId = oturumVerisi.session?.user.id;
  if (!kullaniciId) {
    throw new Error('Kayıtlarım için oturum gerekli.');
  }

  let sorgu = supabase
    .schema('gunluk')
    .from('entries')
    .select(KAYIT_SUTUNLARI)
    .eq('user_id', kullaniciId);

  if (imlec !== null) {
    sorgu = sorgu.or(imlecFiltresi(imlec));
  }

  // Bir fazlasını isteyip sonraki sayfa olup olmadığını ek sorgu yapmadan anlarız.
  const { data, error } = await sorgu
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(SAYFA_BOYUTU + 1)
    .overrideTypes<KayitSatiri[], { merge: false }>();

  if (error) {
    throw error;
  }

  const dahaVar = data.length > SAYFA_BOYUTU;
  const sayfa = dahaVar ? data.slice(0, SAYFA_BOYUTU) : data;
  const sonuncu = sayfa[sayfa.length - 1];

  return {
    kayitlar: sayfa.map(ozeteCevir),
    sonrakiImlec:
      dahaVar && sonuncu ? imleciOlustur({ createdAt: sonuncu.created_at, id: sonuncu.id }) : null,
  };
}
