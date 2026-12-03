# Test Senaryosu Şablonu

Bu şablon, Günlük'ün mobil uygulaması (Android, iOS) ve web paneli için test senaryosu ve test case yazarken kullanılır.
İyi bir senaryo, uygulamayı hiç görmemiş birinin bile aynı adımları izleyip aynı sonuca ulaşabileceği kadar açıktır.

Neyin hangi ortamda test edildiği [`test.md`](test.md), ortamların ayrıntısı [`altyapi.md`](altyapi.md) dosyasında. Test sırasında bulunan hata ClickUp'ta Bug listesine kaydedilir.

## Kavramlar

| Terim | Anlamı | Örnek |
|---|---|---|
| Test senaryosu (scenario) | Neyi test edeceğimizin üst başlığı | "Kullanıcı girişi" |
| Test case | Senaryonun tek bir somut kontrolü, adımları ve beklenen sonucuyla | "Geçerli e-posta ve şifreyle giriş" |
| Test suite | Bir arada koşulan test case'ler | "Smoke suite", "Giriş modülü suite" |

---

## Format 1: Gherkin (Given / When / Then)

Hem insan hem otomasyon tarafından okunabilir. Türkçe karşılıkları: *Diyelim ki / Eğer / O zaman*.

```gherkin
Senaryo: <senaryo adı>
  Given <başlangıç durumu / ön koşul>
  When  <kullanıcının yaptığı eylem>
  And   <ek eylem>
  Then  <beklenen sonuç — ölçülebilir olmalı>
  And   <ek beklenen sonuç>
```

- **Given** = başlangıç durumu (ön koşul)
- **When** = kullanıcının yaptığı eylem
- **Then** = beklenen sonuç (ölçülebilir olmalı!)

### Örnek

```gherkin
Senaryo: Geçerli bilgilerle giriş
  Given kullanıcı web panelin giriş sayfasında (masaüstü Chrome)
  When  e-posta alanına "test@ornek.com" yazar
  And   şifre alanına "Dogru123!" yazar
  And   "Giriş Yap" butonuna dokunur
  Then  ana sayfa açılır
  And   üst menüde kullanıcının adı görünür
```

---

## Format 2: Klasik test case

Her test case için aşağıdaki bloğu kopyalayıp doldurun.

```markdown
### <ID> — <Başlık>

| Alan | Değer |
|---|---|
| **ID** | TC-<MODÜL>-<NNN> |
| **Başlık** | <Ne test edildiği, tek cümle> |
| **Tür** | Pozitif / Negatif / Sınır değer / Edge case / Mobil |
| **Öncelik** | Yüksek / Orta / Düşük |
| **Ön koşul** | <Test başlamadan ne hazır olmalı> |
| **Test verisi** | <Kullanılacak e-posta, şifre, ürün vb.> |
| **Ortam** | Yerel / PR önizlemesi / Test (dev) / Demo (main) / Mobil test build'i (EAS) · <Android / iOS / Web panel, cihaz ya da tarayıcı, sürüm> |
| **Durum** | Geçti / Kaldı / Bloke / Koşulmadı |

**Adımlar**
1. <Tek eylem>
2. <Tek eylem>
3. <Tek eylem>

**Beklenen sonuç:** <Somut ve kontrol edilebilir sonuç>

**Gerçekleşen sonuç:** <Koşulduktan sonra doldurulur>

**İlgili hata:** <BUG-ID, varsa; ClickUp görev no>
```

### Alan açıklamaları

| Alan | Açıklama |
|---|---|
| ID | `TC-LOGIN-001` gibi benzersiz kod |
| Başlık | Ne test edildiği, tek cümle |
| Öncelik | Yüksek / Orta / Düşük |
| Ön koşul | Test başlamadan ne hazır olmalı (hesap var, çıkış yapılmış) |
| Test verisi | Kullanılacak e-posta, şifre, ürün vb. |
| Adımlar | Numaralı, her adımda tek eylem |
| Beklenen sonuç | Ne olmalı (somut ve kontrol edilebilir) |
| Ortam | Yerel / PR önizlemesi / Test (dev) / Demo (main) / Mobil test build'i (EAS); platform (Android / iOS / Web panel), cihaz ya da tarayıcı, sürüm. Ortamlar: [`altyapi.md`](altyapi.md) |
| Durum | Geçti / Kaldı / Bloke / Koşulmadı |

---

## Test case seti (özet tablo)

Bir senaryonun tüm test case'lerini tek tabloda listelemek için:

| ID | Başlık | Tür | Öncelik | Beklenen sonuç | Durum |
|---|---|---|---|---|---|
| TC-XXX-001 | | | | | Koşulmadı |
| TC-XXX-002 | | | | | Koşulmadı |

### Örnek: Giriş ekranı

| ID | Başlık | Tür | Beklenen sonuç |
|---|---|---|---|
| TC-LOGIN-001 | Geçerli e-posta + şifre ile giriş | 🟢 Pozitif | Ana sayfa açılır |
| TC-LOGIN-002 | Yanlış şifre | 🔴 Negatif | "E-posta veya şifre hatalı" mesajı, giriş yapılmaz |
| TC-LOGIN-003 | Boş alanlarla gönderme | 🔴 Negatif | Alanların altında zorunlu alan uyarısı |
| TC-LOGIN-004 | Geçersiz e-posta formatı (`abc@`) | 🔴 Negatif | Format uyarısı, istek gönderilmez |
| TC-LOGIN-005 | Çok uzun e-posta (255+ karakter) | 🟣 Sınır değer | Uygun uyarı, ekran bozulmaz |
| TC-LOGIN-006 | Şifre göster/gizle ikonu | 🟢 Pozitif | Şifre görünür / gizlenir |
| TC-LOGIN-007 | Giriş butonuna hızlıca 3 kez dokunma | 🟠 Edge case | Tek istek gider, tek oturum açılır |
| TC-LOGIN-008 | Gönderim sırasında internetin kesilmesi | 🟠 Edge case | Anlaşılır hata mesajı, girilen veri kaybolmaz |
| TC-LOGIN-009 | Mobil uygulamada e-posta alanında doğru klavye | 🔵 Mobil | @ içeren e-posta klavyesi açılır |
| TC-LOGIN-010 | Mobil uygulamada telefon yatay çevrildiğinde giriş ekranı | 🔵 Mobil | Ekran yatay moda dönmüyor, form ve buton bozulmadan görünür |

---

## Senaryo bulma teknikleri

1. **Pozitif / negatif:** Önce "mutlu yol"u (her şey doğru), sonra her alanın nasıl yanlış doldurulabileceğini yaz.
2. **Sınır değer analizi:** Alan 1-50 karakter alıyorsa 0, 1, 50, 51'i dene.
3. **Denklik sınıfları:** Benzer davranan girdileri grupla, her gruptan bir örnek seç.
4. **Keşif testi (exploratory):** 30-60 dakikalık zaman kutusu ve bir hedefle serbest test.
5. **Kullanıcı hikayesinden türet:** Her hikayenin kabul kriterleri en az bir test case olmalı.

## İyi senaryo kontrol listesi

- [ ] Her adımda tek eylem var.
- [ ] Beklenen sonuç ölçülebilir: "düzgün çalışır" değil, "ana sayfa açılır ve ad görünür".
- [ ] Test verisi yazılı, kişiye bağlı değil.
- [ ] Test case bağımsız: başka bir testin sonucuna güvenmiyor.
- [ ] Başlık okununca ne test edildiği anlaşılıyor.
