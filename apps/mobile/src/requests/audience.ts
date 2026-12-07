// "Kim görebilir?" seçenekleri (GNL-2.1-T5). Talep formu ve talep detayı buradan okur.
// Değerler veritabanındaki gunluk.request_audience ile aynıdır;
// ekranda görünen adlar henüz kesin değil, yalnızca buradan değiştirilir.
export type Audience = 'responsible_only' | 'program';

export const AUDIENCE_OPTIONS: { value: Audience; label: string; description: string }[] = [
  {
    value: 'responsible_only',
    label: 'Sadece sorumlular',
    description: 'Sen, atanan grup ve admin görür.',
  },
  {
    value: 'program',
    label: 'Programım',
    description: 'Bunlara ek olarak programındaki tüm sorumlular görür.',
  },
];

export const DEFAULT_AUDIENCE: Audience = 'responsible_only';
