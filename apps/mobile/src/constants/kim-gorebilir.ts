// "Kim görebilir?" seçenekleri (GNL-2.1-T5). Talep formu ve talep detayı buradan okur.
// Değerler veritabanındaki gunluk.request_audience ile aynıdır;
// ekranda görünen adlar henüz kesin değil, yalnızca buradan değiştirilir.
export type KimGorebilir = 'responsible_only' | 'program';

export const KIM_GOREBILIR_SECENEKLERI: { deger: KimGorebilir; ad: string; aciklama: string }[] = [
  {
    deger: 'responsible_only',
    ad: 'Sadece sorumlular',
    aciklama: 'Sen, atanan grup ve admin görür.',
  },
  {
    deger: 'program',
    ad: 'Programım',
    aciklama: 'Bunlara ek olarak programındaki tüm sorumlular görür.',
  },
];

export const VARSAYILAN_KIM_GOREBILIR: KimGorebilir = 'responsible_only';
