# ADR dizini

ADR (Architecture Decision Record), sonradan değiştirmesi pahalı bir teknik kararın kısa kaydıdır: bağlam, seçenekler, karar ve sonuç. "Bu neden böyle yapıldı?" sorusunun cevabı burada durur.

## Numaralandırma ve dosya adı kuralı

- Numara dört haneli ve sıralıdır: `0001`, `0002`, ...
- Bir numara **bir kez** kullanılır. Silinen ya da reddedilen kararın numarası başka karara verilmez.
- Dosya adı: `NNNN-kisa-baslik.md`. Küçük harf, Türkçe karakter yok, kelimeler `-` ile ayrılır. Örnek: `0008-supabase.md`.
- Yeni ADR için [`sablon.md`](sablon.md) kopyalanır, bir sonraki boş numara verilir ve bu dizine bir satır eklenir.
- Karar değişirse eski ADR silinmez. Durumu "yerine yenisi geçti (ADR-NNNN)" yapılır, yeni karar yeni numarayla yazılır.
- ADR bir PR ile girer. PR başlığı `CU-<clickup-id> · açıklama` biçimindedir.

## Durumlar

| Durum | Anlamı |
|---|---|
| önerildi | Yazıldı, ekip onayını bekliyor |
| kabul edildi | Geçerli karar |
| reddedildi | Düşünüldü, seçilmedi; gerekçesi kayıtta durur |
| yerine yenisi geçti | Artık geçerli değil; yeni karar ADR numarasıyla belirtilir |

## Kayıtlar

| No | Başlık | Durum | Kaynak |
|---|---|---|---|
| 0001 | Mimari ve teknoloji yığını | güncellenecek (26 Kasım kararlarına göre) | Teknik dokümantasyon |
| [0002](0002-mobil-react-native-expo.md) | Mobil: React Native + Expo, native (PWA yok) | kabul edildi | 26 Kasım ortak karar |
| [0003](0003-ayri-backend-yok.md) | Ayrı backend yok: Next.js sunucu kodu ve Edge Functions | kabul edildi | 26 Kasım ortak karar |
| 0004 | `pizle_gunluk_v1` görünümünün alanları | açık (2 Aralık'ta netleşecek) | Teknik dokümantasyon |
| 0005 | Kayıt silme: kalıcı silme yok; soft delete değerlendiriliyor (US-1.13) | karar verildi, ayrıntı açık | Teknik dokümantasyon |
| 0006 | Başlık teyit edilecek | teyit edilecek | ClickUp |
| 0007 | Başlık teyit edilecek | teyit edilecek | ClickUp |
| [0008](0008-supabase.md) | Veri, giriş ve dosya için Supabase | kabul edildi | 26 Kasım ortak karar |
| [0009](0009-vercel-ve-eas.md) | Yayın: web için Vercel, mobil için EAS | kabul edildi | 26 Kasım ortak karar |
| [0010](0010-orm-yok.md) | ORM yok: `supabase-js` ve üretilen tipler | kabul edildi | 26 Kasım ortak karar |
| [0011](0011-dockersiz-yerel-gelistirme.md) | Docker'suz yerel geliştirme | kabul edildi | 26 Kasım ortak karar |
| [0012](0012-semalar-divizyon-veride.md) | Şemalar ve migration'lar `divizyon-veri`'de | kabul edildi | 26 Kasım ortak karar |

## 26 Kasım kararları hangi ADR'de?

| Karar | ADR |
|---|---|
| Supabase | 0008 |
| Vercel ve EAS | 0009 |
| Expo (PWA yok) | 0002 |
| Ayrı backend yok | 0003 |
| ORM yok | 0010 |
| Docker'suz yerel geliştirme | 0011 |
| Şemaların `divizyon-veri`'de durması | 0012 |

Not: ADR-0006 ve ADR-0007, ClickUp'ta geçen numaralardır; teknik dokümantasyonda karşılığı yok. İçerikleri teyit edilene kadar bu numaralar başka karara verilmez.
