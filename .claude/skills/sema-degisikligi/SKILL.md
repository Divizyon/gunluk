---
name: sema-degisikligi
description: Veritabanında tablo, sütun, RLS politikası ya da görünüm değişikliği gerektiğinde divizyon-veri reposu için şema değişikliği isteği hazırlar. Kullanıcı yeni tablo/alan istediğinde, bir özellik için veri modeli değişmesi gerektiğinde ya da "şema değişikliği", "migration", "RLS" dediğinde kullan.
argument-hint: "[ne değişecek]"
---

# Şema değişikliği isteği

Şema, RLS ve migration'lar bu repoda **yazılmaz**; ortak `divizyon-veri` reposunda PR ile değişir. Bu skill o PR için bir istek metni hazırlar ve Günlük tarafında etkilenen kodu listeler. Bu repoda SQL dosyası ya da migration oluşturma.

## Adımlar
1. Kullanıcıdan şunları netleştir (bilinmeyeni uydurma, sor):
   - Hangi kullanıcı ihtiyacı ya da story için? (ClickUp task ID'si)
   - Hangi şema: `gunluk` (bizim), ortak `users` (yalnızca okuruz) ya da `pizle_gunluk_v*` görünümü.
   - Yeni/değişen tablo ve alanlar, tipleri, zorunlu mu, varsayılan değer.
   - Kim okur, kim yazar? (katılımcı, mentor, program ekibi, Direktörlük)
2. Kuralları kontrol et, ihlal varsa kullanıcıyı uyar:
   - Ortak `users` şemasına Günlük yazmaz.
   - Kayıt kalıcı silinmez; `deleted_at` ile işaretlenir.
   - Direktörlük kişi bazlı satır görmez; yalnızca toplu sonuç.
   - `pizle_gunluk_v1`'in mevcut alanları değiştirilmez; gerekirse `pizle_gunluk_v2` açılır.
   - RLS politikası olmadan yeni tablo açılmaz. Herkese açık politika (`using (true)`) yalnızca bilinçli bir kararla yazılır; isteğe "Test" bölümünde açık politikaları bulan kontrol sorgusunu ekle: `select tablename, policyname, cmd from pg_policies where qual = 'true';`
3. Aşağıdaki şablonla isteği yaz.
4. Bu repoda değişiklikten etkilenecek dosyaları listele (tipleri kullanan yerler). Kodu değiştirme; şema merge olup tipler yeniden üretilmeden kod tarafı başlamaz.

## Şablon
```markdown
## Şema değişikliği isteği: <kısa başlık>

**ClickUp:** CU-<id> · **İsteyen:** Günlük squad'ı

### Neden
<hangi ihtiyaç, hangi story>

### Değişiklik
| Şema.tablo | Alan | Tip | Zorunlu | Not |
|---|---|---|---|---|

### RLS
| Rol | Okur | Yazar | Koşul |
|---|---|---|---|

### Geriye uyumluluk
<mevcut sorgu, görünüm ya da başka squad etkileniyor mu?>

### Test
<her politika için "bu rol bu satırı görmeli mi?" senaryoları>
```

Bitince metni kullanıcıya göster. `divizyon-veri`'ye PR'ı kullanıcı ya da ortak katman ekibi açar.
