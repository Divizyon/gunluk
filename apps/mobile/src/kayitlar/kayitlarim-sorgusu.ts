// 09 · GNL-1.10-T1 · Kayıtlarım sorgusu: yalnızca kendi kayıtları, en yeni önce, 50'lik imleçle.
// Ekranlar (20 · Kayıtlarım listesi) yalnızca kayitlarimiGetir'i çağırır.
//
// Neden user_id filtresi şart: RLS "entries: okur" politikası başkalarının Program ve Ekip kayıtlarını
// da açar (GNL-1.8). RLS tek başına "yalnızca benimkiler" demez; filtreyi biz koyarız (AC1).

import { supabase } from '../lib/supabase';
import type { Gorunurluk, KayitOzeti, KayitSayfasi, KayitTuru } from './kayit-tipleri';
import { imlecFiltresi, imleciOlustur } from './kayitlarim-imleci';

/** Bir sayfadaki kayıt sayısı (GNL-1.10 AC6). */
export const SAYFA_BOYUTU = 50;

/** gunluk.entries'ten okunan sütunlar. Adlar K-09 gereği İngilizce. */
export type KayitSatiri = {
  id: string;
  entry_date: string;
  created_at: string;
  kind: 'work_done' | 'experience' | 'interaction' | 'memory' | 'learning';
  visibility: 'private' | 'team' | 'program';
  body: string;
};

const SUTUNLAR = 'id, entry_date, created_at, kind, visibility, body';

const TUR_ESLEMESI: Record<KayitSatiri['kind'], KayitTuru> = {
  work_done: 'yapilan_is',
  experience: 'deneyim',
  interaction: 'etkilesim',
  memory: 'ani',
  learning: 'ogrenme',
};

const GORUNURLUK_ESLEMESI: Record<KayitSatiri['visibility'], Gorunurluk> = {
  private: 'ozel',
  team: 'ekip',
  program: 'program',
};

export function ozeteCevir(satir: KayitSatiri): KayitOzeti {
  return {
    id: satir.id,
    kayitTarihi: satir.entry_date,
    olusturulma: satir.created_at,
    // Program günü sırası ortak.program_days gelince eklenecek (GNL-1.2-T2); şimdilik gösterilmez.
    programGunu: null,
    tur: TUR_ESLEMESI[satir.kind],
    gorunurluk: GORUNURLUK_ESLEMESI[satir.visibility],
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
    .select(SUTUNLAR)
    .eq('user_id', kullaniciId)
    // RLS silinenleri zaten gizler; koşul burada da olunca entries_user_date_idx kullanılır.
    .is('deleted_at', null);

  if (imlec !== null) {
    sorgu = sorgu.or(imlecFiltresi(imlec));
  }

  // Bir fazlasını isteyip sonraki sayfa olup olmadığını ek sorgu yapmadan anlarız.
  const { data, error } = await sorgu
    .order('entry_date', { ascending: false })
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
      dahaVar && sonuncu
        ? imleciOlustur({ entryDate: sonuncu.entry_date, createdAt: sonuncu.created_at, id: sonuncu.id })
        : null,
  };
}
