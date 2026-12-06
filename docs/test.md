# Test Yaklaşımı

Bu belge ekibin neyi, nerede ve nasıl test ettiğini; kimin hata kaydettiğini ve kimin onay verdiğini anlatır. Günlük iki uygulamadan oluşur: katılımcıların kullandığı **mobil uygulama** (`apps/mobile`, React Native + Expo, native) ve program ekibinin kullandığı **web panel** (`apps/web`, Next.js, Vercel'de). Testler iki uygulama için ayrı planlanır.

> Sorumlu: QA (Şule Gönüllü) · Gözden geçirenler: Tech Lead, PO

Ortamların ayrıntısı [`altyapi.md`](altyapi.md), dal ve PR kuralları [`gelistirme-standartlari.md`](gelistirme-standartlari.md), test senaryosu biçimi [`test-senaryosu-sablonu.md`](test-senaryosu-sablonu.md) dosyasında.

---

## 1. Ortamlar

Tablo [`altyapi.md`](altyapi.md) ve [README](../README.md#pipeline-ve-ortamlar) ile aynıdır; ortam değişirse önce orası güncellenir.

| Ortam | Ne için | Veritabanı | Nasıl güncellenir | Hangi testler | Durum |
|---|---|---|---|---|---|
| Yerel | Geliştirme | Ortak Supabase | `npm run dev:web` / `npm run dev:mobile` (mobil: Expo Go ile QR) | Birim testleri, Playwright (web), elle ilk kontrol | Hazır |
| PR önizlemesi (yalnızca web) | Birleştirmeden önce PO ve QA kontrolü | Ortak Supabase | Her PR'da Vercel otomatik açar, linki PR'a yorum olarak ekler | Web panelde senaryo ve keşif testi, PO kabul kontrolü | Hazır |
| Test (`dev` dalı) | Birleşen işlerin birlikte denenmesi | Ortak Supabase | PR `dev`'e birleşince otomatik | Regresyon, rol / yetki testi, uçtan uca akışlar | Hazır |
| Demo (`main` dalı) | Program ekibine ve review'lara gösterilen sürüm | Ortak Supabase | Release PR'ı `main`'e birleşince otomatik | Sunum öncesi kısa duman testi (giriş ve temel akış) | Adres açık, henüz `main`'i göstermiyor |
| Mobil test build'i (EAS) | Telefona kurulabilen test sürümü | T17'de belirlenecek | Tech Lead EAS'te tetikler | Gerçek cihazda mobil kontrol listesi, regresyon | T17 bekliyor |

**Supabase:** Tek ortak proje var (`divizyon-yazilim-gelisim`), yalnızca sentetik (sahte) veri. Yerel, PR önizlemesi, Test ve Demo aynı veritabanına bağlanır; ayrı bir `demo` projesi yok (5 Aralık kararı).

Ortam adresleri [`altyapi.md`](altyapi.md) dosyasında.

PR önizlemesi yalnızca web panel için vardır. Mobil değişiklikler birleşmeden önce yerelde Expo Go ile, birleştikten sonra EAS test build'inde denenir.

---

## 2. Platformlar ve test matrisi

### Mobil uygulama (`apps/mobile`)

| Platform | Nasıl denenir | Ne zaman |
|---|---|---|
| iOS | Gerçek iPhone: Expo Go (yerel) ve EAS test build'i | Her yeni ekran ya da akışta |
| Android | Gerçek Android telefon: Expo Go (yerel) ve EAS test build'i | Her yeni ekran ya da akışta |

- En az bir gerçek iOS ve bir gerçek Android cihazda denenir.
- Expo Go ile denenen uygulama yayındaki uygulamadan farklı davranabilir ([ADR-0002](adr/0002-mobil-react-native-expo.md)). Kritik akışlar (giriş, kayıt bırakma, görsel ekleme) EAS test build'inde yeniden denenir.

**Mobil kontrol listesi** (yeni ekran ya da akışta):
- [ ] Klavye: doğru klavye tipi açılıyor (e-posta alanında `@` içeren klavye), klavye alanları ve butonları örtmüyor, klavye kapatılabiliyor.
- [ ] Döndürme: uygulama yalnızca dikey (portrait) çalışır; telefon yatay çevrilince ekran **yatay moda dönmüyor** ve bozulmuyor.
- [ ] Ağ kesintisi: işlem sırasında internet kesilince anlaşılır hata mesajı çıkıyor, girilen veri kaybolmuyor, bağlantı gelince tekrar denenebiliyor.
- [ ] Arka plan: uygulama arka plana alınıp geri açılınca ekran ve girilen veri korunuyor, oturum düşmüyor.
- [ ] İzinler: kamera / galeri izni ilk kullanımda soruluyor; izin reddedilince uygulama çökmüyor ve ne yapılacağını söylüyor.
- [ ] Geri hareketi: Android geri tuşu / hareketi ve iOS kaydırarak geri dönme beklenen ekrana götürüyor, kaydedilmemiş veri sorulmadan kaybolmuyor.
- [ ] Görsel ekleme: en fazla 3 görsel sınırı uygulanıyor.
- [ ] Hata mesajı iç ayrıntı (SQL, stack trace, anahtar) içermiyor.

### Web panel (`apps/web`)

| Tarayıcı | Otomatik (Playwright) | Elle |
|---|---|---|
| Chrome (masaüstü) | Chromium | Her yeni ekran ya da akışta |
| Safari (masaüstü) | WebKit | Yeni ekran ya da akışta |
| Edge (masaüstü) | Chromium (Chrome ile aynı motor) | Gerektiğinde |
| Dar ekran | Gerekiyorsa dar pencere boyutu | Gerektiğinde |

Bu listede olmayan bir tarayıcıda çıkan sorunlar en düşük ciddiyetle kaydedilir.

---

## 3. Test türleri

### Otomatik testler

| Tür | Uygulama | Araç | Ortam | Ne zaman | Sorumlu |
|---|---|---|---|---|---|
| Birim testleri | Web, mobil, `packages/` | Henüz seçilmedi (bkz. [Açık kararlar](#9-açık-kararlar)) | Yerel + CI | Her PR'da | QA |
| Uçtan uca (E2E) | Yalnızca web panel | **Playwright** | Yerel, PR önizlemesi, Test | Her PR'da ve `dev`'e birleştikten sonra | QA |
| Mobil otomasyon | Mobil | **Yok.** Mobil şimdilik yalnızca elle test edilir. | | | |

AGENTS.md'de "test aracını QA seçecek" yazar; seçim bu belgede tutulur. Web uçtan uca test aracı **Playwright**'tır. Birim test aracı henüz seçilmedi.

Otomatik testlerin öncelikli kapsamı: giriş / çıkış, rol bazlı erişim ve temel akış (kayıt bırakma, talep açma, panelde arama ve talebi sonuçlandırma).

### CI ile ilişkisi

Testler repodaki CI'ın son adımıdır ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml), ayrıntı [`altyapi.md`](altyapi.md#ci-adımları)). `dev` ya da `main`'e açılan her PR'da sırayla çalışır:

```
install (npm ci) → lint → typecheck → build → test (npm run test)
```

- `npm run test` her workspace'in `test` komutunu çalıştırır. Bir test kırmızıysa PR birleştirilemez.
- Yerelde aynı kontrol: `npm run lint && npm run typecheck && npm run build && npm run test`
- CI'da gerçek anahtar yoktur; testler gerçek Supabase anahtarına ihtiyaç duymamalıdır.

### Elle testler

| Tür | Ortam | Ne zaman | Sorumlu |
|---|---|---|---|
| Senaryo testi (yazılı test senaryolarıyla) | Web: PR önizlemesi · Mobil: Yerel (Expo Go) | Her PR'da | QA |
| Keşif testi (senaryosuz, zaman kutulu serbest deneme) | PR önizlemesi / Test | Her yeni özellikte | QA |
| Gerçek cihaz kontrolü (en az bir iOS, bir Android) | Mobil test build'i (EAS) | Yeni ekran ya da akış eklendiğinde | QA |
| Rol / yetki testi | Test (`dev`) | Yetkiyle ilgili her değişiklikte | QA |
| Regresyon testi (eski özellikler bozuldu mu) | Test (`dev`) + Mobil test build'i | Release PR'ı (`dev` → `main`) öncesi | QA |
| Kabul testi (kabul kriterlerinin denenmesi) | PR önizlemesi / Test | İş incelemeye geldiğinde | PO |

Test senaryoları [`test-senaryosu-sablonu.md`](test-senaryosu-sablonu.md) ile yazılır.

---

## 4. Test verisi

- **Yalnızca sentetik (uydurma) veri** kullanılır; gerçek kişi verisi hiçbir ortamda kullanılmaz. Ekran görüntülerinde ve hata kayıtlarında da gerçek veri olmaz.
- Testler ortak Supabase projesindeki sentetik veriyle yapılır. Şema ve örnek veri `divizyon-veri` reposunda yönetilir.
- Demo da aynı veritabanını kullandığı için testte yazılan veri demoda görünebilir. Nasıl ayrılacağı açık konu (aşağıdaki tabloya bak).

### Rol bazlı kurallar

Yetkiyi arayüz değil, veritabanındaki RLS korur. Bu yüzden rol testleri yalnızca "buton görünüyor mu" diye değil, "veri gelmiyor mu" diye yapılır. Her rol için ayrı sentetik test hesabı kullanılır.

| Kural (README ve AGENTS.md) | Nasıl test edilir |
|---|---|
| Kişisel kaydı sahibi, ilgili mentor ve program ekibi görür | Başka bir katılımcının hesabıyla kayıt görülemiyor; ilgisiz mentor göremiyor |
| Direktörlük yalnızca toplu sonuç görür | Direktörlük hesabıyla kişi bazlı hiçbir kayıt, isim ya da görsel gelmiyor; yalnızca toplu sonuçlar var |
| Görseller özel bucket'ta, yalnızca imzalı URL ile erişilir | Görsel adresi oturum olmadan ya da süresi geçince açılmıyor |
| Panelde kimlik sunucuda doğrulanır | Oturum kapatılınca panel sayfaları açılmıyor, giriş ekranına yönlendiriyor |
| 5 gün yanıtsız kalan talep kendiliğinden kapanır | Sentetik veriyle süresi dolmuş talep kapalı görünüyor |

---

## 5. Hata kaydı

- Hatalar **ClickUp**'ta **Bug** listesinde kaydedilir. GitHub Issues hata kaydı için kullanılmaz.
- Her kayıtta: adımlar, beklenen sonuç, gerçekleşen sonuç, platform (Android / iOS / Web panel), ortam, sürüm, ciddiyet, öncelik ve ekran görüntüsü / video.
- Ortam seçenekleri: **Yerel**, **PR önizlemesi**, **Test (`dev`)**, **Demo (`main`)**; mobil için **Mobil test build'i (EAS)**.
- **Ciddiyet** (hatanın uygulamaya etkisi, QA belirler):
  - **Critical:** uygulama kullanılamıyor, veri kaybı veya güvenlik açığı
  - **Major:** ana akış çalışmıyor, geçici çözüm yok
  - **Minor:** özellik hatalı ama geçici çözüm var
  - **Trivial:** görsel veya metin sorunu, akışı etkilemiyor
- **Öncelik** (ne zaman düzeltileceği, genelde PO veya Tech Lead belirler):
  - **P0 – Critical:** hemen, diğer işler durdurulur
  - **P1 – High:** bu sprintte
  - **P2 – Medium:** planlanan sırayla
  - **P3 – Low:** zaman kalırsa
- Hemen düzeltilmeyecek hatalar README'deki [**Bilinen hatalar ve teknik borç**](../README.md#bilinen-hatalar-ve-teknik-borç) listesine `- açıklama (CU-xxx)` biçiminde, ClickUp task kimliğiyle yazılır. Listeyi QA tutar; hata kapanınca listeden çıkarır.

---

## 6. İş akışı

```
feature/CU-<id>-... ──PR──▶ dev (test ortamı) ──release PR──▶ main (demo)
        │                        │                               │
  QA: PR önizlemesi          QA: regresyon,                  QA: duman testi
  (web) / Expo Go (mobil)    rol testi, EAS build
```

1. Geliştirici `dev`'den `feature/CU-<clickup-id>-kisa-aciklama` dalı açar ve `dev`'e PR açar.
2. CI çalışır (`install → lint → typecheck → build → test`). Kırmızıysa geliştirici düzeltir.
3. QA PR'da test eder: web için PR önizlemesinde, mobil için yerelde Expo Go ile. Kabul ve doğrulama kriterlerini tek tek dener.
4. QA hata bulursa ClickUp'ta kaydeder ve işe bağlar. Geliştirici düzeltir, QA aynı adımlarla tekrar test eder (retest).
5. Açık Critical veya Major hata kalmayınca PO kabul kriterlerini dener ve onay verir ya da geri gönderir.
6. Tech Lead onaylar ve squash ile `dev`'e birleştirir. QA Test ortamında (ve mobil için EAS test build'inde) regresyon yapar.
7. Release PR'ı (`dev` → `main`) öncesi QA regresyonu tamamlar; demo güncellenince kısa duman testi yapar.

---

## 7. "Bitti" tanımı

Bir iş aşağıdakilerin hepsi sağlandığında **bitti** sayılır:

- [ ] CI yeşil: lint, typecheck, build ve test geçiyor.
- [ ] İlgili otomatik testler yazıldı ve geçiyor.
- [ ] QA elle testleri tamamladı (web: PR önizlemesi; mobil: gerçek cihaz).
- [ ] Rol / yetki kuralına dokunan işlerde rol testi yapıldı.
- [ ] Açık Critical veya Major hata yok. Kalan hatalar ClickUp'ta kayıtlı, gerekiyorsa Bilinen hatalar listesinde.
- [ ] PO kabul kriterlerini denedi ve onay verdi.

---

## 8. Onay ve roller

**QA hata kaydeder, onayı PO verir.**

- QA test eder, hataları kaydeder ve işin teste hazır olup olmadığını bildirir. QA tek başına iş kabul etmez.
- PO kabul kriterlerini dener ve işi kabul eden ya da reddeden kişidir.
- Tech Lead teknik kararlarda (test araçları, ortamlar) son sözü verir; PR'ı onaylar ve birleştirir.

Ekip README'deki [Ekip ve roller](../README.md#ekip-ve-roller) tablosundadır.

| Rol | Testle ilgili sorumluluk |
|---|---|
| Tech Lead | Test yaklaşımının ve araç seçiminin teknik onayı, PR onayı ve birleştirme, EAS test build'inin tetiklenmesi |
| Product Owner | Kabul kriterlerinin yazılması ve denenmesi, son onay, hata önceliğinin belirlenmesi |
| DevOps | CI ve ortamların (Vercel, PR önizlemesi) çalışır durumda tutulması |
| QA | Birim ve otomasyon (Playwright) testlerinin yazılması; test senaryoları ve elle testler; kabul ve doğrulama kriterlerinin kontrolü; hata kaydı ve retest; Bilinen hatalar listesinin tutulması |
| Developer | Hataların düzeltilmesi, işin teste hazır olduğunun bildirilmesi, PR açıklamasında nasıl test edildiğinin yazılması |

---

## 9. Açık kararlar

| Konu | Durum | Karar veren |
|---|---|---|
| Birim test aracı | Seçilmedi; seçilince bu belgeye ve `package.json` `test` komutlarına eklenir | QA + Tech Lead |
| Demo sırasında test verisinin görünmemesi | Tek ortak veritabanı var; test verisinin demodan nasıl ayrılacağına karar verilmedi | QA + PO |
| Mobil test build'i linki ve hangi Supabase'e bağlanacağı | T17'de yazılacak | Tech Lead |
| ClickUp Bug listesinin yeri ve bağlantısı | Liste açılınca bu belgeye bağlantı eklenir | QA |
| README "Bilinen hatalar" bölümünün Bug listesine bağlanması (T30) | Ayrı PR ile yapılacak | QA |
| GitHub `hata.yml` şablonu | Hatalar ClickUp'ta tutulduğu için kullanım şekli netleşmedi; ortam seçeneklerinde Mobil test build'i (EAS) yok | Tech Lead + QA |
| Mobil otomasyon aracı | Şimdilik yok, mobil elle test edilir | QA + Tech Lead |
| Her rol için sentetik test hesapları | Ortak Supabase'de hazırlanacak | QA + `divizyon-veri` sorumlusu |

---

## Gözden geçirme

Bu belge Tech Lead ve PO tarafından okunur. Onay, ClickUp'ta [T28](https://app.clickup.com/t/z8r3fe7zuz) görevinin yorumlarında kayıtlıdır.
