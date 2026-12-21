# Divizyon Günlüğü · Tasarım kuralları v2 (mobil)

> **Durum: güncel tasarım (21 Aralık 2026).** Uygulamanın tasarımı, `local/tasarim-calismasi` dalındaki son yerel tasarımdır. Bu dosya o tasarımı **birebir** anlatır; tasarım bundan sonra bu hâliyle devam eder.
> Kaynak: yerel daldaki kodun ekranda görünen hâli (`apps/mobile/src`). Renkler `giris/tema.ts`, tür renkleri `records/EntryKindBadge.tsx`, squad renkleri `feed/squad-identity.ts`.

## 0. Bu dosya nasıl okunur

Amaç tek: yeni bir ekran ya da bileşen yapan kişi, mevcut ekranlardan **ayırt edilemeyen** bir sonuç çıkarsın.

- **Esas olan tasarımdır.** Bu dosyadaki her değer, ekranda bugün görünen değerdir. Dosya ile ekran arasında fark görürsen ekran doğrudur; dosya düzeltilir.
- **Farklı ekranlarda farklı değer varsa** dosya her birini ekranıyla birlikte yazar ve yeni ekranda hangisinin kopyalanacağını söyler.
- **Yeni değer icat etme.** Bir renk, boy, köşe ya da boşluk bu dosyada yoksa, önce mevcut ekranlarda karşılığı aranır; yoksa tasarım sahibine sorulur.
- **Önce hazır bileşen.** Aynı işi yapan bileşen varsa yenisi yazılmaz; §7'de hangi dosyanın kullanılacağı yazıyor.
- Ölçüler **pt** (React Native birimi). Referans cihaz iPhone 17 (390 × 844; üst güvenli alan 62, alt 34).

İçindekiler: [1 İlkeler](#1-temel-ilkeler) · [2 Renk](#2-renk) · [3 Yazı](#3-yazı) · [4 Ölçü](#4-ölçü-boşluk-köşe) · [5 Yüzey](#5-yüzeyler-ve-gölge) · [6 Hareket](#6-hareket-ve-titreşim) · [7 Bileşenler](#7-bileşenler) · [8 Ekranlar](#8-ekranlar) · [9 Dil](#9-metin-dili) · [10 Erişilebilirlik](#10-erişilebilirlik) · [11 Kontrol listesi](#11-yeni-ekran-kontrol-listesi) · [12 Geliştirici notları](#12-geliştirici-notları)

---

## 1. Temel ilkeler

1. **Defter hissi.** Zemin noktalı, sıcak bir kâğıttır (`paper`); kartlar kâğıdın üstünde duran sayfalardır.
2. **Günün ana eylemi amber'dir.** Birincil düğme, alt bardaki + ve "Bugünün sayfası" kartının kenarı `accent` (#FFB347) ile çizilir. Amber dolgu ayrıca okunmamış/sayı rozetlerinde, kayıtlı gün ✓ rozetinde, kutlama dairesinde ve ilerleme çubuğu dolgusunda kullanılır.
3. **Amber üstündeki yazı iki türlüdür.** `GlassButton` (`orange`), `AddButton`, `GlassSheet` birincil onay ve `turuncuUstu` kullanan her öğede yazı/ikon `ink` (#221F1C) olur. Elle çizilmiş amber dolgularda yazı/ikon `#FFFFFF`'tir: alt bar + düğmesi, Taslak kartındaki "Devam et", bildirim sayı rozeti (`HeaderActions`, Topluluk), kayıtlı gün ✓ rozeti (takvim), kutlama ✓ ikonu. Yeni bir amber düğme `GlassButton` ile yapılır (yazı `ink`).
4. **Bugün önce gelir.** Uygulama Bugün ekranıyla (`GunlukScreen`) açılır.
5. **Ekle ortadadır.** Kayıt ve anlık paylaşım alt bardaki ortadaki + ile başlar. Sekme ekranlarında sağ üst köşe bildirim ve profil içindir (`HeaderActions`).
6. **Yaylı, kısa hareket.** Dokununca düğmeler hafifçe küçülüp yaylanarak döner. "Hareketi azalt" açıksa animasyonlar kapanır (bkz. §6'daki istisnalar).
7. **İlerleme sayı, çubuk, seri ve sıralamayla gösterilir.** Bugün'de gün sayısı ve ilerleme çubuğu; Profil'de Program günü halkası, sayı kutuları ve sol üstte **seri rozeti** (`StreakBadge`: ateş ikonu + kesintisiz kayıtlı gün sayısı; bugün kayıt yoksa ateş %55 opaklıkta). Seri rozetine dokununca **Lider tablosu** açılır (`/leaderboard`): "En çok kayıt" / "En uzun seri" segmenti, ilk üç kürsüde (1. amber camda), altında diğerleri, kişinin kendisi "Sen" ve `yumusak` zeminle. Lider tablosu verisi şu an örnek veridir (`mock-leaderboard.ts`). Puan ve başka rozet yoktur.
8. **Suçlamayan, sıcak dil.** Kısa cümle, ikinci tekil şahıs. Talep ekranlarında daha sade.
9. **Gradyan yalnız üç yerde.** Cam malzemenin beyaz yarı saydam dolgusu (`GlassView`, bkz. §5.3), giriş ekranlarının başlık alanı (squad renginde, %78 opaklıktan biraz koyulaşan tona; `GirisBilesenleri.tsx`) ve Topluluk filtre satırının sağ kenarındaki `paper` solması. Başka arka plan yıkaması ve gradyan düğme yoktur.

---

## 2. Renk

### 2.1 Ana tokenlar (`RENK`, `giris/tema.ts`)

`RENK` hem sistem adlarını (`paper`, `card`, `ink`…) hem eski adları (`zemin`, `metin`, `turuncuKoyu`…) taşır; ikisi aynı değeri verir. Ekranlarda eski adlar çok daha sık geçer (`metin` 275, `ikincil` 180, `turuncuKoyu` 51 kez; `ink`, `soft` hiç). Karşılıklar: `zemin`=`paper`, `yuzey`=`card`, `metin`=`ink`, `ikincil`=`pasifIkon`=`soft`, `kenar`=`cizgi`=`rule`, `borderStrong`=`faint`, `bgMuted`=`disabled`, `vurgu`=`turuncuKoyu`=`turuncuAcik`=`accent`, `baglanti`=`gunlukVurgu`=`aink`, `hata`=`err`, `turuncuUstu`=`ink`.

| Token | Hex | Ne için | Ne için DEĞİL |
|---|---|---|---|
| `paper` | `#F6EEDF` | Ekran zemini (noktalı desenle), Topluluk filtre kenar solması | Kart |
| `card` (`yuzey`) | `#FFFDF8` | Kâğıt kart (Topluluk, takvim, etkinlik, kayıt kartı), seçim listesi, ayar grubu, "Bugünün sayfası" | — |
| `rule` (`kenar`, `cizgi`) | `#E5D8C3` | Zemin noktaları, sakin kenar (ör. hayalet düğme) | Etkileşimli alan kenarı |
| `ink` (`metin`, `turuncuUstu`) | `#221F1C` | Ana metin, ikon; `GlassButton` orange üstü yazı/ikon; seçili çip ve seçili gün dolgusu; "bugün" gün kenarı; çok satırlı alan kenarı | — |
| `soft` (`ikincil`, `pasifIkon`) | `#6B6259` | İkincil metin (meta, açıklama), pasif sekme/ikon, Topluluk kartında kişi adı, avatar baş harfleri, `GlassField`/arama/mesaj placeholder'ı | — |
| `faint` (`borderStrong`) | `#8C8173` | Form alanı kenarı (1,5), ikincil/iptal düğme kenarı | Okunacak metin |
| `accent` (`vurgu`, `turuncuKoyu`, `turuncuAcik`) | `#FFB347` | Birincil düğme dolgusu, + düğmesi, odak kenarı, ilerleme dolgusu, rozet dolgusu, seçili takvim günü kenarı. Metin ve ikon rengi olarak da kullanılır: bölüm bağlantısı ("Tümü", "Tekrar dene"), "Değiştir", etkinlik üst yazısı, sayaç uyarısı, menüde seçili ✓, Kazanım "+" ikonu, Durum bayrağı | — |
| `aink` (`baglanti`, `gunlukVurgu`) | `#A85600` | Alt barda seçili sekme yazısı/ikonu, "BUGÜNÜN SAYFASI" üst yazısı, kendi tepki sayın, yorum sayısı, etkinlik noktası (takvim), filtre başlığı, son gün uyarısı, "Bugünün sayfası" gölgesi | Dolgu |
| `yumusak` | `#FFEFD6` | Accent'in açık tonu: alt barda seçili sekme zemini, kayıtlı gün, ilerleme çubuğu rayı, başkasının avatarı, ikon kutusu, onay bekleyen saat | — |
| `navy` | `#2E2A6B` | Kullanan ekran yok | — |
| `tape` | `#F3DC93` | "Bant" süsü ("Bugünün sayfası" kartı) | — |
| `live` | `#E0453A` | Kullanan ekran yok | — |
| `ok` | `#1F8455` | Kullanan ekran yok (başarı yeşili ekranlarda `#23955A`, bkz. §2.5) | — |
| `err` (`hata`) | `#C8442F` | Hata metni, hata kenarı, silme/çıkış (tehlikeli eylem) dolgusu | — |
| `hataZemin` | `#F8E1DC` | Hata kutusu zemini, silme onayı kutusu, tehlikeli satır ikon kutusu | — |
| `disabled` (`bgMuted`) | `#E6DCCB` | Pasif düğme, görsel yer tutucu, iskelet, etiket hapı zemini, ayar satırı ikon kutusu, takvimdeki "Bugün" çipi zemini | — |

`#FFFFFF` ayrıca token dışı olarak sık kullanılır: amber ve `ink` dolgular üstündeki yazı/ikon, iptal düğmesi zemini (alt sayfalar), rozet ve kapak kenarı (2 / 1,5), segment ve görsel düzenleyicide seçili sekme zemini, tür seçiminde seçili tür ikon kutusu.

**Placeholder rengi ekrana göre değişir:** `soft` (`GlassField`, arama, mesaj; en yaygın, yeni alan bunu kullanır), `#A9AFBA` (talep formu, stüdyo rezervasyonu), `#B8BDC9` (editör başlık ve yazı bloğu), `#9AA1AE` (kazanım alanı, anlık paylaşım), `soft` (yorum).

### 2.2 Yarı saydam değerler (kodda kullanılanlar)

`rgba` değerleri token değildir; her ekran kendi değerini yazar. En sık geçenler ve yerleri:

| Değer | Kullanım |
|---|---|
| `rgba(30,34,40,0.32)` | Alt sayfa perdesi (`GlassSheet`, Ekle seçici, gün seçici, tepki listesi). Avatar menüsü `0.35` |
| `rgba(30,34,40,0.45)` | Editör görseli üstü küçük düğme ("Düzenle", "Kaldır"); yükleme katmanı `0.38` |
| `rgba(33,33,33,0.72)` | Görsel üstü sayı hapı ("+2"; kayıt kartı, görsel destesi) |
| `rgba(255,255,255,0.7)` | Cam alt sayfanın ek zemini (`GlassSheet`), yarı saydam satır/kutu zemini (Bugün hata satırı, kazanım alanı, editör tür satırı, Kazanımlar ve Özet çipleri) |
| `rgba(255,255,255,0.75)` | Seçili olmayan çip zemini (Topluluk filtresi, gün seçici, stüdyo günleri, ek seçici) |
| `rgba(255,255,255,0.78)` | Ekle seçici ve gün seçici alt sayfası, selamlama çipi, yorum balonu, Profil yapışkan bar |
| `rgba(255,255,255,0.85)` | Başlık avatar halkası, lider tablosu satırı |
| `rgba(255,255,255,0.92)` | Form alanı zemini (`GlassField`) |
| `rgba(17,24,39,0.08)` | Seçili olmayan çip kenarı (Topluluk filtresi, gün seçici, stüdyo günleri), kazanım alanı kenarı |
| `rgba(33,33,33,0.08)` | Kazanımlar/Özet çip kenarı, yorum çubuğu üst çizgisi, Profil sayı ayracı, lider tablosu satır ayracı |
| `rgba(33,33,33,0.12)` | Liste ayracı (hairline: Kazanımlar, Taleplerim, talep formu), görsel düzenleyici ayracı. Bugün Kazanımlar ayracı `rgba(17,24,39,0.12)` |
| `rgba(33,33,33,0.06)` | Segment kabı (görsel düzenleyici) |
| `rgba(118,118,128,0.12)` | Fotoğraf yer tutucusu (Akış, anlık paylaşım), tepki balonunda basılı öğe. Stüdyo "Dolu" saati ve kapat düğmesi `0.14` |
| `rgba(237,239,244,0.9)` | Taleplerim segment kabı |

Siyah görüntüleyici/kamera ekranları: zemin `#000`/`#000000`, üstündeki haplar `rgba(0,0,0,0.6)` (görüntüleyici) ya da `rgba(0,0,0,0.5)` (kamera, anlık paylaşım), yazı `#fff`/`#FFFFFF`.

### 2.3 Kayıt türleri

Ekranda görünen palet `KIND_STYLES`'tır (`records/EntryKindBadge.tsx`). `tema.ts`'teki `TUR_RENK` ekranlarda kullanılmıyor ve değerleri farklı (Yapılan iş orada mavi); yeni kod tür rengini `KIND_STYLES`'tan okur.

| Tür (kod) | Uzun ad | Kısa ad | İkon | Renk (yazı/ikon/şerit) | Zemin |
|---|---|---|---|---|---|
| `interaction` (eski `memory` de buraya) | Etkileşim ve anı | Etkileşim | `chat` | `#6A3FB2` | `#EFE7FB` |
| `experience` (eski `learning` de buraya) | Deneyim ve öğrenme | Deneyim | `star` | `#1E7A49` | `#E2F5E8` |
| `work_done` | Yapılan iş veya faaliyet | Yapılan iş | `check` | `#9A5A00` | `#FFF0D9` |

- Rozette, filtrede ve tür seçiminde **uzun ad** (`KIND_LABELS`); dar yerlerde kısa ad (`KIND_SHORT_LABELS`).
- Kazanım `experience` yeşiliyle gösterilir (ikon `star`).

### 2.4 Squad renkleri

Ekranda görünen palet `feed/squad-identity.ts`'tir. `tema.ts`'teki `SQUAD_RENK` ekranlarda kullanılmıyor ve değerleri farklı; yeni kod `squadIdentity()`'yi kullanır.

| Squad | Renk | Açık ton |
|---|---|---|
| Divizyon Günlüğü | `#E0701A` | `#FFEBD6` |
| 360 Değerlendirme | `#7E4FC0` | `#EFE7FB` |
| Marketplace | `#23955A` | `#E2F5E8` |
| Program İzleme | `#2F7FD0` | `#E3EFFC` |
| Tanınmayan ad | Addan türetilen sabit bir sıra ile yukarıdaki dördünden biri | |
| Squad yok (ad boş) | `accent` | `yumusak` (Profil, Kazanımlar, Özet, Lider tablosu yedeği) |

Squad rengi **kimlik** için kullanılır: profil halkası, profil kapağı (açık ton, düz), squad çipi noktası ve yazısı, squad adı, lider tablosu kürsü avatar kenarı, giriş ekranı başlık alanı ve kod adımındaki dolu düğme (yazı `#FFFFFF`).

### 2.5 Durum renkleri

**Talep durumu** (`requests/request-badge-colors.ts`):

| Durum | Görünen ad | Grup | Zemin | Yazı |
|---|---|---|---|---|
| `open` | Açık | Açık | `#E7EEFB` | `#2F57A8` |
| `claimed` | Üstlenildi | Süreçte | `#FDEBCB` | `#8A5300` |
| `answered` | Yanıtlandı | Süreçte | `#FDEBCB` | `#8A5300` |
| `closed` | Çözüldü | Çözüldü | `#E3F6F0` | `#1F7A5E` |
| `cancelled` | İptal edildi | (listede yok) | `#EDEFF4` | `#4A5262` |

**Talep türü** (aynı dosya): ekipman ve teknik destek `#E7EEFB`/`#2F57A8` · proje önerisi `#EFEAFE`/`#5B3FB8` · program ve mentorluk `#E0F4F1`/`#11695E` · mekân ve operasyon `#F7EAE3`/`#8A4A2B` · diğer `#EDEFF4`/`#4A5262`.

**Bildirim türleri** (`notifications/inbox.ts`): talep `requests` `#2F7FD0`/`#E3EFFB` · kayıt `heart` `#D2457A`/`#FBE6EE` · hatırlatma `pencil` `aink`/`yumusak` · stüdyo `studio` `#7E4FC0`/`#EFE7FA` · anlık `camera` `aink`/`yumusak` · etkinlik `calendar` `#23955A`/`#E2F4EA`.

**Başarı (katılım, QR):** `#23955A` yazı/ikon, `#E2F4EA` zemin.

**Stüdyo saatleri** (`StudioScreen.tsx`, kart kenarı 1,5): boş `#FFFFFF` zemin + kesik `rgba(255,179,71,0.6)` kenar, ikon `accent`, yazı `ink` · dolu `rgba(118,118,128,0.14)` zemin, yazı ve ikon `soft` · senin `accent` dolgu, yazı ve ikon `ink` · onay bekliyor `yumusak` zemin + `rgba(255,179,71,0.5)` kenar, yazı `ink`, ikon `accent`. Geçmiş saat yazısı `rgba(96,105,123,0.55)`.

**Takvim günleri:** bkz. [§8.3.4](#834-takvim-kartı).

### 2.6 Kullanılan renk eşleşmeleri

| Zemin | Yazı / ikon | Nerede |
|---|---|---|
| `paper`, `card`, cam | `ink`, `soft`, `aink`, `accent`, `err` | Metin, bağlantı, sayaç; `accent` bağlantı ve ikonlarda ("Tümü", "Değiştir", ✓) |
| `accent` | `ink` | `GlassButton` orange, `AddButton`, `GlassSheet` birincil onay, stüdyoda "Senin" saati, Profil Talepler kartındaki sayı, yorum gönder ikonu |
| `accent` | `#FFFFFF` | Alt bar +, Taslak "Devam et", bildirim sayı rozeti, kayıtlı gün ✓ rozeti, kutlama ✓ |
| `yumusak` | `aink`, `accent`, `ink` | Seçili sekme (`aink`), Kazanım "+" ikonu (`accent`), onay bekleyen saat (`ink`) |
| `ink` | `#FFFFFF` | Seçili çip (Topluluk filtresi, gün seçici), seçili takvim günü |
| `err` | `#FFFFFF` | Tehlikeli onay düğmesi (`GlassSheet`, anlık paylaşım silme) |
| Squad rengi | `#FFFFFF` | Giriş başlığı, kod adımındaki dolu düğme |
| Tür zemini | Tür rengi | Tür rozeti, ikon kutusu |
| `hataZemin` | `err` | Hata kutusu |
| Durum/tür zemini | Durum/tür yazısı | Talep rozetleri, bildirim ikon kutuları |

---

## 3. Yazı

### 3.1 Yazı tipi

- **Nunito**, üç dosya yüklenir: **400** (`FONT.regular`), **700** (`FONT.bold`), **900** (`FONT.black`).
- `FONT.medium` 400'e, `FONT.semibold` 700'e düşer. Ekranlarda ikisi de çok yaygındır; görünen kalınlık yalnız 400 ve 700'dür.
- Metin `ui/AppText`'in `Text`/`TextInput`'u ile yazılır; stilde `fontWeight` verilirse doğru Nunito dosyasına çevrilir. Üç dosya react-native'in `Text`'ini doğrudan kullanır (`GainField`, `SelectField`, `PassiveNotice`).
- İtalik yalnız editördeki biçimlendirmede (`Nunito_400Regular_Italic`, `Nunito_700Bold_Italic`).

### 3.2 Yazı ölçeği (ekranlarda kullanılan)

Kalınlık sütunundaki 700, `bold` ya da `semibold`; 400, `regular` ya da `medium` olarak yazılmış olabilir. Satır yüksekliği "—" olan stillerde kodda `lineHeight` verilmemiştir.

| Ad | Boy/satır | Kalınlık | Harf aralığı | Renk | Nerede |
|---|---|---|---|---|---|
| `screenTitle` | 32/36 | 700 | −0.96 | ink | Sekme ekranı başlığı (`ScreenHeader`): Bugün, Akış, Topluluk, Stüdyo |
| `screenSubtitle` | 13/16 | 700 | 0 | soft | `ScreenHeader` alt başlığı |
| `pageTitle` | 34/40 | 700 | −0.6 | ink | "Talepler" başlığı. Giriş ekranı başlığı 34/40, −0.68 |
| `hero` | 28/34 | 700 | −0.5 (tür adımı), −0.4 (talep formu), 0 (editör başlık girdisi) | ink | "Ne kaydetmek istiyorsun?", "Ne hakkında?" (yeni talep), editör başlık girdisi |
| `display` | 26/32 | 700 | −0.4 (Profil adı), 0 (diğerleri) | ink | Profil adı, rezervasyon saati (`tabular-nums`), izin ekranı başlıkları |
| `headline` | 24/30 | 700 | −0.3 (talep başlığı), 0 (ay adı) | ink | Talep başlığı (detay), ay adı (takvim) |
| `headlineBlack` | 24/30 | 900 | −0.3 | ink | Yalnız "Bugünün sayfası" başlığı |
| `question` | 22/28 | 700 | −0.3 (editör), 0 (Ayarlar, avatar kırpma) | ink | Editördeki tür sorusu, Ayarlar başlığı. Kutlama cümlesi 22/— |
| `stat` | 28/34 | 700 | −0.5 | ink | Büyük sayı (Durum kartı gün sayısı) |
| `statSmall` | 20/25 | 700 | 0 | ink | Sayı kutusu değeri (Profil) |
| `topBarTitle` | 20/26 | 700 | −0.2 | ink | `ScreenTopBar` başlığı (talep detayı, bildirimler, kayıt formu) |
| `sheetTitle` | 20/26 | 700 | 0 | ink | Alt sayfa başlığı (`GlassSheet`, "Ne eklemek istersin?", "Gün seç"), QR kartı başlığı |
| `title18` | 18/24 | 700 | 0 | ink | Hata/boş durum başlığı, etkinlik kartı başlığı, "Yorumlar", ay/yıl seçici satırı. Lider tablosu başlığı 18/23 |
| `barTitle` | 17/22 | 700 | 0 | ink | Kendi üst çubuğunu çizen ekranların başlığı ("Kazanımlar", "Anlık paylaş", Özet, QR, rezervasyon, talep formu, görsel düzenleyici) |
| `sectionTitle` | 17/22 | 700 | 0 | ink | Bölüm başlığı ("Durum", "Günün kazanımları"), link kartı başlığı, Ekle seçici seçenekleri. `StatusMessage` başlığı 17/24 |
| `cardTitle` | 16/20 ya da 16/21 | 700 | 0 | ink (Topluluk kartında soft) | 16/20: Topluluk ve anlık paylaşım kişi adı, katmanlı kart tür adı. 16/21: kayıt detayı yazar adı, talep satırı başlığı, talep türü adı |
| `cardBody` | 16/23 | 400 | 0 | ink | Topluluk kartı gövdesi, katmanlı kayıt kartı, kazanım notu ve alanı. Talep açıklaması 16/24 |
| `readBody` | 17/27 | 400 | 0 | ink | Kayıt detayı gövdesi (uzun okuma) |
| `editorBody` | 18/28 | 400 | 0 | `#3A3F47` | Editörde yazı bloğu |
| `body` | 15/22 | 400 | 0 | soft/ink | Açıklama, boş durum metni, alt sayfa açıklaması |
| `label` | 15/20 | 700 | 0 | ink | Form etiketi (`GlassField`), `GlassButton` yazısı (her yükseklikte), toast |
| `button16` | 16/— | 700 | 0 | ink / `#FFFFFF` (err üstü) | `GlassSheet` onay ve iptal, "Günlüğe yaz" düğmesi, alt sayfa "Vazgeç" |
| `chip` | 14/18 ya da 14/— | 700 | 0 | soft / seçili `#FFFFFF` (ink zeminde) | 14/18: Kazanımlar/Özet çipleri, segment ve sekme yazısı, "Bugün" çipi. 14/—: Topluluk filtresi, bölüm bağlantısı ("Tümü"), "Değiştir" |
| `small` | 14/20 | 400 | 0 | soft | Kart içi açıklama |
| `meta` | 13/18 | 400 | 0 | soft | Tarih, saat, squad·rol, alt başlık |
| `metaStrong` | 13/18 | 700 | 0 | soft/aink/err/tür | Rozet yazısı, vurgulu meta, alan hatası |
| `caption` | 12/16 | 400 | 0 | soft | Alan ipucu, lejant, sayaç |
| `captionStrong` | 12/16 | 700 | 0 | soft / seçili aink | Alt bar sekme yazısı, küçük rozet |
| `eyebrow` | 12/— ya da 13/18 | 700 | 0.4 | soft | BÜYÜK HARF bölüm etiketi: 12/— Ayarlar "HESAP", rezervasyon "NE İÇİN?"; 13/18 talep formu ve Taleplerim bölümleri. Takvim yıl etiketi 12/16, 0.6; Özet kartı dönem adı 11/—, 0.6 |
| `eyebrowBlack` | 11/14 | 900 | 0.7 | aink | Yalnız "BUGÜNÜN SAYFASI" |
| `badgeNumber` | 10/12 | 700 | 0 | `#FFFFFF` | Bildirim sayı rozeti (accent zeminde) |
| `input` | 16/22 | 400 | 0 | ink | `GlassField` girdisi. Anlık paylaşım metni 17/24, kazanım alanı 16/23, editör blokları `editorBody` |

Notlar:

- Pek çok stilde `lineHeight` yoktur; en sık görülenler 15 kalın (14 yerde), 14 kalın (17 yerde), 12 normal ve kalın (~28 yerde), 13 (~18 yerde) ve 16 kalın düğme yazılarıdır. Yeni stil `lineHeight` ile yazılır ve tablodaki boy/satır çiftlerinden biri kopyalanır.
- Büyük harf, metne `toLocaleUpperCase('tr-TR')` ile uygulanır.
- Başlıklar cümle düzenindedir; büyük harf yalnız `eyebrow` stillerinde.
- 900 yalnız "Bugünün sayfası" kartında kullanılır (`headlineBlack`, `eyebrowBlack`).
- Rakamlar Stüdyo saatinde, rezervasyon saatinde ve takvimde `fontVariant: ['tabular-nums']` ile yazılır.
- `theme/typography.ts`'teki `TYPE` ekranlarda kullanılmıyor; değerleri bu tabloyla aynı değil.

---

## 4. Ölçü, boşluk, köşe

### 4.1 Izgara

- Ekran yan boşluğu **16**. Yatay kaydırılan çip/gün satırları `marginHorizontal: −16` ile kenara taşar, içerik yeniden 16 boşlukla başlar (Kazanımlar, Özet, Stüdyo).
- İç içe kart içeriği yan boşluğu kartın kendi `padding`'idir.
- Akış ızgarası (iki sütun): sütun arası **10**, dikey aralık **14**, görsel ile alt satır arası 6.

### 4.2 Boşluk ölçeği

En sık kullanılan değerler: **8 · 12 · 16 · 10 · 14 · 6 · 4 · 2 · 20 · 24 · 18** (çoktan aza). Ayrıca 5, 3, 13, 7, 32, 40, 28, 22 az sayıda yerde geçer.

| Ne | Değer |
|---|---|
| Sekme ekranında bölümler arası (ScrollView `gap`) | Bugün 14; Profil, Stüdyo, Kazanımlar, Özet 16. Yeni ekran 16 kullanır (en yaygın) |
| Bölüm başlığı ile içerik arası | 10 (`TodaySection`) |
| Kartlar arası (liste) | 12 (Topluluk) |
| Kart iç boşluğu | 16 (Topluluk kartı, Taslak), 18 (link kartları, etkinlik kartı, seçili saat kartı), 14 (Durum kartı), 20 (Bugünün sayfası, `GlassSheet`), 16 (Ekle seçici alt sayfası). Profil kartı 8 (kapağı kenara yakın taşır) |
| Kart içi satırlar arası | 12 (bloklar), 8–10 (satır içi), 4–6 (başlık + alt satır) |
| İkon ile yazı arası | 6–8 (çip, hap), 10–14 (liste satırı, kart başı, link kartı 14) |
| Form alanları arası | 22 (talep formu) |
| Etiket ile alan arası | 6 (`GlassField`) |
| Sekme içeriği alt boşluğu | 104 (`BOTTOM_BAR_SPACE` = 66 + 22 + 16) |
| Yığın ekranı alt boşluğu | `insets.bottom + 32` (talep formu, talep detayı, bildirimler); sabit 40 (Kazanımlar, Özet, anlık paylaşım, rezervasyon); sabit 32 (kayıt detayı). Yeni ekran `insets.bottom + 32` kullanır |

### 4.3 Köşe değerleri

| Değer | Ne |
|---|---|
| 10 | Küçük ikon kutusu (32 pt, ayar satırı), takvim kapak görseli |
| 12 | Etkinlik ikon kutusu (40 pt), takvim kapak kutusu, Topluluk kart içi öğe |
| 14 | Form alanı (`GlassField`), uyarı kutusu (flat cam), kart içi görsel (Topluluk), "Bugünün sayfası" içi düğme kutusu |
| 16 | İkon kutusu 52 pt (link kartları), çok satırlı alan, menü seçeneği, stüdyo saat kartı, Akış ızgara görseli, editör görseli, Taleplerim segment kabı |
| 18 | Kâğıt kart (Topluluk, katmanlı kayıt, etkinlik), ayar grubu, menü alanı, `GlassMenu` alanı, flat uyarı kartı (giriş, Topluluk), lider tablosu kürsü bloğu |
| 20 | Ekle seçici seçeneği, seçim listesi alt sayfası, kazanım alanı, yorum alanı, lider tablosu satırı, anlık paylaşım görseli (sayfa) |
| 22 | Bugün cam bölüm kartları (Durum, Kazanımlar), takvim kartı ve yapışkan hafta şeridi, açılır menü, Profil sayı kutuları, Taslak "Devam et" düğmesi |
| 24 | Cam bilgi kartları (Taslak, QR, bildirimler, etkinlik, seçili saat, talep durum kutusu), toast, arama çubuğu, anlık paylaşım fotoğraf kutusu, ek kutuları, tür seçim kartı |
| 28 | Profil kartı, Profil link kartları (Kazanımlar, Talepler, Özet, aylık etkinlik), `GlassSheet`, "Bugünün sayfası" |
| 999 / yükseklik÷2 | Düğme, çip, hap, rozet, ikon düğme |

- İkon kutusu: 52 pt → 16; 48 pt → 16 (etkinlik rozeti) ya da daire (Ekle seçici); 40 pt → 12 ya da daire (bildirimler); 32 pt → 10 (ayarlar) ya da daire (talep türü, kazanım satırı); 28 pt → 9 (menü).
- Görsel köşesi: Topluluk kart içi 14, Akış ızgarası ve editör 16, anlık paylaşım sayfası 20, anlık paylaşım oluşturma 24.

### 4.4 Boyutlar

| Öğe | Ölçü |
|---|---|
| Dokunma alanı | En az 44 × 44 (görünen küçükse `hitSlop` ile; `GlassButton` en az 44) |
| Yuvarlak ikon düğme | 44 (`HeaderActions`, `ScreenTopBar`), 48 (filtre/menü, `MyRequestsFilterBar`) |
| Düğme yüksekliği | 48 (`GlassButton` varsayılanı), 52 (giriş ana düğmesi, `GlassSheet` onay ve iptal), 50 (Ekle seçici "Vazgeç") |
| Çip yüksekliği | 36 (Topluluk filtresi, "Bugün" çipi), 30 (selamlama çipi) |
| Liste satırı | En az 48 (menü, seçim listesi, tepki listesi), 56 (ayar satırı, avatar menüsü) |
| Form alanı (tek satır) | 16 boy + 22 satır + 14/14 iç boşluk + 1,5 kenar (≈ 53) |
| Alt bar | 66 yükseklik, iç boşluk 6, kenarlardan 12, alttan `max(insets.bottom, 22)`, köşe 33 |
| Ekle (+) düğmesi | 46 daire, alt barın ortasında; `AddButton` (yüzen) 60 |

**İkon boyları:** 7–9 (takvim ✓ rozeti), 12–14 (rozet/çip içi), 16–18 (satır içi, küçük düğme), 20 (üst çubuk, alan, düğme içi), 22 (sekme, ikon kutusu 52), 24 (+ düğmesi, giriş geri), 26–28 (izin ekranı, boş durum), 40 (kutlama). Çizgi kalınlığı 2; `bold` ve `plus` ikonunda 2,4.

**Avatar boyları:** 20 (Akış ızgara meta), 32 (yorum yazma), 34 (yorum), 36 (anlık paylaşım sayfası), 38 (Profil yapışkan bar), 40 (Topluluk kartı, lider tablosu satırı, başlıkta 44 halka içinde), 44 (kayıt detayı yazarı), 58 / 72 (lider tablosu kürsü; 1. 72), 104 (Profil, 122 halka). Kendisi: zemin `accent`; diğerleri `yumusak`; baş harfler 700 `soft`.

### 4.5 Güvenli alan

- Sekme ekranı: `SafeAreaView edges={['top']}` (`TabScene`); alt boşluk `BOTTOM_BAR_SPACE`.
- Yığın ekranı: `StackScene` (üst, sol, sağ); alt boşluğu ekran kendi verir (bkz. §4.2).
- Alt sayfa: `GlassSheet`, Ekle seçici ve gün seçici sabit `padding: 12, paddingBottom: 22` kullanır (en yaygın); tepki listesi `insets.bottom + 12`, Ayarlar `insets.bottom + 16`, görsel düzenleyici `insets.bottom + 12`.
- Toast ve yüzen `AddButton` alt barın üstüne `max(insets.bottom, 22) + 66 + boşluk` ile yerleşir.

---

## 5. Yüzeyler ve gölge

### 5.1 Zemin

`ScreenBackground`: düz `paper` + 18 pt aralıklı noktalar (yarıçap 1,1, renk `rule`). Sekmeler `TabScene`, yığın ekranları `StackScene` içindedir. Kamera ve görsel görüntüleyici siyah zemindir (bkz. §2.2).

### 5.2 Yüzey türleri ve ne zaman hangisi

| Yüzey | Görünüm | Ne zaman |
|---|---|---|
| **Kâğıt kart** | `card` zemin, Gölge 1, kenar yok | Topluluk kartı (köşe 18), katmanlı kayıt kartı (18), etkinlik kartı (18), takvim kartı (22), kayıt kartı, iskelet |
| **Cam (clear)** | GlassView `clear` | Yüzen kontroller (ikon düğme, arama, alt bar, menü, toast, seri rozeti), Bugün'deki bölüm kartları (Durum, Kazanımlar 22; Taslak 24), Profil kartı (28), alt sayfalar, bildirim ve QR kartları |
| **Düz cam (flat)** | GlassView `flat` | Profil link kartları ve sayı kutuları, rezervasyon kartları, uyarı kutuları (14/18) |
| **Amber (orange)** | GlassView `orange`: düz `accent`, amber gölge | `GlassButton` birincil düğme, yüzen `AddButton` (60), Taleplerim'de seçili filtre düğmesi, lider tablosunda 1. kürsü bloğu |
| **Düz amber dolgu** | `accent` zemin (GlassView değil) | Alt bar + (gölge `accent` · .35 · 8 · (0,3)), Taslak "Devam et", rozetler, kutlama dairesi (gölge `accent` · .35 · 20 · (0,10)), `GlassSheet` birincil onay, yorum gönder düğmesi |
| **Vurgu kartı** | `card` + 1,5 `accent` kenar + bant (`tape`, −3°) + vurgu gölgesi, köşe 28 | Yalnız "Bugünün sayfası" |
| **Amber kenarlı cam** | GlassView + 1,5 `accent` kenar | Katılım bekleyen etkinlik kartı, rezervasyonda seçili saat kartı |

### 5.3 Cam malzemesi (GlassView)

| | clear | flat | orange |
|---|---|---|---|
| Dolgu | Gradyan `rgba(255,255,255,0.72)` → `rgba(255,255,255,0.28)`, sol üstten sağ alta | aynı | düz `accent` |
| Bulanıklık | expo-blur 40, light | 40 | 0 |
| Kenar | 1 px `rgba(255,255,255,0.8)` | aynı | `accent` |
| Üst parlama | 1 px `rgba(255,255,255,0.95)`, yanlardan köşe×0,6 içeride | aynı | yok |
| Gölge | `#1E2228` · .14 · 15 · (0,10) | `#1E2228` · .06 · 8 · (0,4) | `#3C2814` · .10 · 6 · (0,4) |
| Varsayılan köşe | 22 | 22 | 22 |

Android'de bulanıklık için ekran `GlassProvider` + `GlassTarget` içinde olmalı; yoksa yarı saydam gradyan kalır.

### 5.4 Gölge düzeyleri

| Düzey | Değer | Ne |
|---|---|---|
| 1 · kart | `#1E2228` · .07 · 17 · (0,5) · elevation 1 | Kâğıt kart. `ui/card-shadow.ts`'teki `CARD_SHADOW` (Topluluk kartı, iskelet); takvim kartı, etkinlik kartı, ek kutusu ve proje önerisi kartı aynı değeri elle yazar; kayıt kartı elevation 2 ile. Yeni kart `CARD_SHADOW`'u import eder |
| 2 · yüzen | `#1E2228` · .12 · 14 · (0,6) · elevation 4 | Yapışkan hafta şeridi |
| Segment | `#1E2228` · .10 · 6 · (0,2) · elevation 2 | Seçili segment (Taleplerim; lider tablosunda elevation'sız) |
| 3 · açılır | `#1E2228` · .18 · 18 · (0,8) · elevation 10 | Hızlı tepki balonu |
| Vurgu | `aink` · .16 · 12 · (0,4) | Bugünün sayfası |
| Görsel çerçevesi | `#212121` · .18 · 6 · (0,3) · elevation 3 | Görsel destesi (Topluluk) |
| Takvim kapağı | `#212121` · .18 · 4 · (0,2) · elevation 2; tarih hapı .15 · 2 · (0,1) | Takvim kapak görseli |
| Diğer | `#000` · .08 · 6 · (0,2) (başlık avatar halkası); `#1F1A33` · .06 · 14 · (0,6) (tür seçim kartı); `#1E2228` · .10 · 12 · (0,−3) · elevation 2 (katmanlı kayıt kartı) | |

---

## 6. Hareket ve titreşim

Animasyonların çoğu `useReducedMotion()`'a bakar; açıksa değer anında ayarlanır. Bakmayanlar: hızlı tepki balonu ve görsel yakınlaştırma. Alt sayfa ve tam ekran Modal'ların çoğu sabit `slide`'dır; yalnız tepki listesi ve kamera ekranları "hareketi azalt"ta `fade` olur.

| Hareket | Değer |
|---|---|
| **Basma (düğme, ikon düğme)** | `usePressScale`: basınca 0,94'e `timing` 90 ms; bırakınca `spring` speed 14 · bounciness 12 |
| **Basma (alt bar +)** | Ölçek 0,94 + opaklık 0,9 (yaysız) |
| **Basma (kart, satır)** | Opaklık 0,7 (en yaygın, ölçek yok); alt sayfa düğmeleri 0,8 |
| **Basma (büyük kart)** | "Bugünün sayfası" ölçek 0,985 + opaklık 0,94; tür seçim kartı ölçek 0,985; Akış karosu ölçek 0,985 + opaklık 0,85 |
| **Pasif** | Opaklık 0,45 |
| Alt bar seçim zemini | `spring` speed 9 · bounciness 9; kayarken `scaleX` 1,12 |
| Menü açılış | `spring` speed 12 · bounciness 10; ölçek 0,92 → 1, (yuvarlak düğmede) y −8 → 0; kapanış `timing` 160 ms |
| Arama açılış (Topluluk) | `spring` speed 12 · bounciness 6; `scaleX` 0,12 → 1; yerleşim `LayoutAnimation` 380 ms, damping 0,82; kapanış 160 ms |
| Arama açılış (Taleplerim) | `spring` stiffness 220 · damping 18; kapanış 160 ms |
| Arama odağı | `spring` speed 14 · bounciness 8; çubuk 1,025, büyüteç 1,15 ve −8°; temizle düğmesi `spring` 16/14 |
| Toast | Giriş `spring` 12/12, y 40 → 0; 2,6 sn kalır; çıkış 180 ms |
| Yerleşim değişimi (Bugün katmanları) | `LayoutAnimation` 450 ms, spring damping 0,78 |
| Takvim sayfa çevirme | `timing` 240 ms `Easing.out(cubic)`; geri dönüş `spring` damping 18 · stiffness 260 |
| Hafta şeridi kaydırma | `timing` 150 ms `Easing.in(quad)`, sonra `spring` damping 20 · stiffness 240 |
| Yapışkan şerit giriş | `timing` 180 ms `out(quad)`, y −12 → 0 |
| Hızlı tepki balonu | `spring` 22/8, ölçek 0,6 → 1, y 12 → 0; emojiler `spring` 20/12, 28 ms arayla |
| Kutlama | `spring` friction 5 · tension 90, daire ölçek 0,4 → 1; 1300 ms sonra kapanır |
| "Günlüğe yaz" sallanması | ±2,5°, ilk 1400 ms sonra, sonra 7 sn'de bir |
| Alt sayfa | Modal `slide` |

**Titreşim** (`lib/haptics.ts`):

| Fonksiyon | Ne zaman |
|---|---|
| `successHaptic()` (Success) | Kayıt kaydedildi kutlaması |
| `pageTurnHaptic()` (Soft) | Takvim sayfası/haftası değişti |
| `longPressHaptic()` (Medium) | Topluluk kartında uzun basma ile açılan balon |
| `selectionHaptic()` | Hızlı tepki balonundan seçim |

Başka yerde titreşim yok (alt bar, düğmeler, form).

---

## 7. Bileşenler

Her bileşen için önce **hazır olanı kullan**; aynı işi yapan ikinci bir bileşen yazılmaz. Dosya adları `apps/mobile/src/` altına göredir. Yazı kalınlıkları ekranda görünen değerdir: `FONT.medium` 400, `FONT.semibold` 700 olarak çizilir (`theme/fonts.ts`); `fontWeight: '600'` da AppText'te 700'e düşer.

### 7.1 Ekran başlığı (sekme ekranları) · `ui/ScreenHeader.tsx`

- Kap: başlık satırı (row, `alignItems: flex-start`, `space-between`, `gap` 10, `minHeight` 44) + isteğe bağlı alt satır.
- Başlık: 32/36 700 −0.96 ink, `paddingTop` 4 (44'lük düğmelerle ilk satır ortalı), `accessibilityRole="header"`. Bugün'deki selamlamada (`today/GreetingSection.tsx`) 2 satıra iner (`titleLines={2}`), diğerlerinde 1.
- Alt satır: 13/16 700 soft, `marginTop` 4 (Stüdyo: oda adı; Topluluk'un tarihli başlığı: uzun tarih).
- Sağ: `HeaderActions` (zil + profil). Topluluk'ta önce arama düğmesi (44'lük cam `clear` daire, `search`/`close` 20 ink, `usePressScale`), sonra HeaderActions; aralarında `gap` 10.
- Başlık alanının boşluğunu ekran verir: Akış ve Topluluk'ta `paddingHorizontal` 16, `paddingTop` 16, `paddingBottom` 12; Bugün ve Stüdyo'da başlık kaydırılan içeriğin ilk öğesidir (içerik `paddingHorizontal` 16, `paddingTop` 16).
- Kullananlar: Bugün, Akış, Topluluk, Stüdyo. Sekme ekranı kendi başlık stilini yazmaz.

### 7.2 Başlık eylemleri · `ui/HeaderActions.tsx`

- Satır `gap` 10. İki 44'lük düğme, ikisi de `usePressScale`, `hitSlop` 4.
- **Zil:** cam `clear` daire 44, `bell` 21 ink. Okunmamış varsa rozet: sağ üstten −3, `minWidth` 18 · yükseklik 18 · `paddingHorizontal` 4 · köşe 9 · zemin `accent` · 2 px `#FFFFFF` kenar · sayı 10/12 700 `#FFFFFF` · 9'dan fazlaysa "9+". → `/notifications`.
- **Profil:** 44'lük halka (`padding` 2, zemin `rgba(255,255,255,0.85)`, gölge `#000` · .08 · 6 · (0,2)) içinde Avatar 40 `own`. Resim yoksa baş harfler, profil gelmeden "?". → `/profile`.
- a11y: "Bildirimler" / "Bildirimler, N okunmamış", "Profil".

### 7.3 Alt ekran üst çubuğu (yığın ekranları)

Yığın ekranlarında alt bar yoktur; ekran `StackScene` içindedir. Üst çubuğun bir ortak bileşeni ve elle yazılmış dört biçimi vardır.

**Ortak bileşen · `ui/ScreenTopBar.tsx`** (yeni yığın ekranında bu kullanılır):

- Satır: row, `alignItems: center`, `gap` 12, `paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 12, `minHeight` 68.
- **Sol:** `GlassButton variant="clear" height={44}`, genişlik 44. `backIcon="close"` → `close` 20 ink; varsayılan `chevron-left` 20 ink. a11y `backLabel` (varsayılan "Geri"; "Kapat", "Talepler", "Vazgeç").
- **Başlık:** `flex: 1`, **sola yaslı**, 20/26 700, `letterSpacing` −0.2, ink, tek satır, `accessibilityRole="header"`. Alt satır yoktur.
- **Sağ:** `right` ile verilen eylem (`flexShrink: 0`); verilmezse boş kalır. RecordForm'da amber `GlassButton` 44 (`check` 18 bold + yazı).
- Kullananlar: Bildirimler; talep detayının yükleniyor / hata / bulunamadı hâlleri; yeni talep ve talep düzenlemenin yükleniyor / hata hâlleri; kayıt düzenlemenin düzenlenemez hâli; kayıt oluşturmanın izin hâlleri; `records/RecordForm.tsx`.

**Ortalı çubuk (elle yazılmış)** · `live/LiveShareScreen.tsx`, `records/block-editor/BlockEditor.tsx`, `requests/RequestForm.tsx`, `gains/GainsScreen.tsx`, `summary/PeriodSummaryScreen.tsx`, `studio/BookingRequestScreen.tsx`, `attendance/ScanScreen.tsx`:

- Satır: row, `alignItems: center`, `gap` 12, `paddingHorizontal` 16, `paddingTop` 12 (Kazanımlar ve Kazanım özeti: 8), `paddingBottom` 8.
- **Sol:** `GlassButton variant="clear" height={44}`, genişlik 44. Form, paylaşım, rezervasyon ve QR'da `close` 20 ink (a11y "Kapat"; talep düzenlemede "Vazgeç"); Kazanımlar ve Kazanım özetinde `chevron-left` 20 ink (a11y "Geri").
- **Orta:** `flex: 1`, **ortalı**. Başlık 17/22 700 ink, `accessibilityRole="header"`. İsteğe bağlı alt satır 13/18 400 soft: "Bir fotoğraf, birkaç kelime" (Anlık paylaş), oda adı (Rezervasyon isteği), etkinlik adı (QR okut), dönem adı (Kazanımlar, Kazanım özeti). RequestForm'da alt satır yok, başlık tek satır `textAlign: center`. Editörde başlık yerine tarih: "21 Aralık Pazartesi" 17/22 700 ink (gün adı 400 soft) + saat 13/18 400 soft (düzenlemede "14:30 · Düzenleniyor").
- **Sağ:** amber `GlassButton` height 44: yazılı ("Paylaş", "Gönder", "Kaydet", "Tekrar dene") ya da yalnız ikon (editörde `check` 20 bold, a11y "Kaydet"; Kazanım özeti boşken `journal` 20, a11y "Günlük'e git"). Eylem yoksa 44 genişliğinde boş `View` (başlık ortada kalsın).

**Talep detayı** · `requests/RequestDetail.tsx`:

- Satır: row, `alignItems: center`, `paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 12, `minHeight` 68.
- Sol: `GlassButton variant="clear" height={44}`, `chevron-left` 20 ink, a11y "Talepler". Sağ: işlem menüsü (`GlassMenu variant="round"`, 48).
- Başlık ekranın tam ortasında (mutlak konum, iki yandan `paddingHorizontal` 76): 18/24 700 −0.2 ink "Talep" + alt satır 13/18 400 soft "#takip no". Talepte sohbet yoktur (21 Aralık).

**Kayıt detayı** · `app/my-records/[id].tsx`:

- Satır: row, `space-between`, `paddingHorizontal` 16, `paddingTop` 4, `paddingBottom` 6.
- Sol: `Pressable` içinde cam `clear` daire 44 (köşe 22), `chevron-left` 20 ink, a11y "Geri"; basınca opaklık 0,7 (ölçek yok).
- Orta: "21 Aralık Pazartesi" 16/21 700 ink (gün adı 400 soft) + saat 12/16 400 soft.
- Sağ: düzenleyebilen aktif üyede aynı daire içinde `pencil` 18 ink, a11y "Düzenle"; değilse 44'lük boş `View`.

**Talepler** · `requests/RequestsPageScreen.tsx`:

- Satır: row, `space-between`, `paddingHorizontal` 16, `paddingTop` 4. Başlık çubukta değil, altında (`MyRequestsFilterBar`: "Talepler" 34/40 700 −0.6).
- Sol: `GlassButton variant="clear" height={44}`, genişlik 44, `chevron-left` 20 ink, a11y "Profil'e dön". Sağ: amber `GlassButton` 48 "Yeni talep" + `plus` 16 bold.

### 7.4 Alt bar · `feed/BottomNav.tsx`

- Sıra: **Bugün** (`sun`) · **Akış** (`camera`) · **+** · **Topluluk** (`group`) · **Stüdyo** (`studio`).
- Konum: absolute, `left`/`right` 12, `bottom` `max(insets.bottom, 22)`. Cam `clear`, köşe 33, yükseklik 66, iç `padding` 6, `accessibilityRole="tablist"` "Ana menü".
- Barın arkasında üç kat bulanıklık (`BlurView` 5, light; bantlar 0 / .35 / .65): ekranın altından barın yarısına kadar.
- **Sekme:** `flex` 1, yükseklik 54, köşe 27, ikon 22 + yazı 12/16 700, `gap` 2. Renk: seçili `aink`, değil `soft`.
- **Seçim zemini:** sekmenin arkasında `yumusak`, köşe 27; `spring` (speed 9, bounciness 9) ile kayar, arada `scaleX` 1,12. Menüde olmayan bir rotadayken (Profil, Talepler) görünmez.
- **+ düğmesi:** sekme değildir, seçili olmaz. 46 daire, zemin `accent`, gölge `accent` · .35 · 8 · (0,3), `plus` 24 `#FFFFFF`. Basınca ölçek 0,94 + opaklık 0,9. a11y "Ekle: günlüğe yaz ya da anlık paylaş". `AddChooserSheet`'i açar.
- Detay ve form ekranlarında alt bar yoktur.
- Profil ve Talepler alt barda değildir (Profil sağ üstten, Talepler Profil'den açılır).

### 7.5 Ekle seçimi · `feed/AddChooserSheet.tsx`

- Modal `slide`. Perde `rgba(30,34,40,0.32)`, sarmalayıcı `padding` 12 + alt 22, cam `clear` köşe 28, `padding` 16, `gap` 10, ek zemin `rgba(255,255,255,0.78)`.
- Başlık "Ne eklemek istersin?" 20/26 700 ink, `paddingHorizontal` 4, `paddingBottom` 2.
- **Seçenek satırı:** row, `gap` 12, `padding` 14, köşe 20, zemin `card`, 1 px `rgba(17,24,39,0.06)` kenar; basınca 0,8.
  - İkon dairesi 48 (zemin: Günlük `yumusak`, Akış `#E8E4FA`), ikon (`journal` / `camera`) 22 ink.
  - Başlık 17/22 700 ink; açıklama 14/19 400 soft; hedef satırı 12/16 700 `aink`, `marginTop` 4. Metinler arası `gap` 2.
  - Sağda `chevron-right` 18 soft.
- Seçenekler: **Günlüğe yaz** ("Bugün ne yaptın, ne öğrendin, kiminle ne konuştun?" · "Günlüğüne kaydedilir, Topluluk'ta görünür") → `/create-record`; **Anlık paylaş** ("O anın fotoğrafı ve birkaç kelime." · "Akış'ta paylaşılır") → `/live-share`. iOS'ta yeni ekran pencere kapandıktan sonra açılır.
- En altta "Vazgeç": `minHeight` 50, köşe 25, zemin `#FFFFFF`, 1,5 `faint` kenar, `marginTop` 4, yazı 16 700 ink; basınca 0,8.

### 7.6 Düğmeler · `ui/glass/GlassButton.tsx`

| Tür | Görünüm | Ne zaman |
|---|---|---|
| **Birincil** (`variant="orange"`, varsayılan) | Düz `accent`, yazı/ikon `ink`, gölge `#3C2814` · .10 · 6 · (0,4) | Ekranın ana eylemi |
| **İkincil cam** (`variant="clear"`) | Cam `clear`, yazı/ikon `ink` | Geri/kapat, "Yeniden çek", ikincil seçim |
| **İkincil düz** | `#FFFFFF` zemin, 1,5 `faint` kenar, `minHeight` 52, köşe 26, yazı 16 700 ink | GlassSheet ve Gün seç'te "Vazgeç" |
| **Tehlikeli** | `err` zemin, `minHeight` 52, köşe 26, yazı 16 700 `#FFFFFF` | GlassSheet `danger` onayı (silme, çıkış, iptal) |
| **Metin bağlantı** | Zemin yok, `hitSlop` 10 ya da 44'lük alan | Bugün bölümlerinde "Tümü" / "Tekrar dene": 14 700 `accent`. Diğerleri `aink`: Tepkiler "Tekrar dene" 15 700, tepki satırındaki kişi bağlantısı 13/18 700, pasif üye uyarısında "Tamam" 14 700 |
| **Altı çizili bağlantı** | 15/20 700 ink, altı çizili | "↻ Yeniden aç" (`RequestStatusBox`); talep formunda tür bandındaki "Değiştir" 14 700 altı çizili |

- Ölçü: hap, köşe yükseklik/2, `paddingHorizontal` 20, ikon-yazı `gap` 8. Yükseklik varsayılan 48; üst çubukta 44; `minHeight` en az 44. Yazı her yükseklikte 15/20 700.
- Basınca `usePressScale`: ölçek 0,94 (90 ms), bırakınca yaylı dönüş; "Hareketi azalt" açıkken ölçek değişmez.
- Yalnız ikonlu düğme kare (genişlik = yükseklik) ve `accessibilityLabel` zorunlu.
- `busy`: ikonun yerine aynı renkte `ActivityIndicator` (yazı kalır), düğme pasif ama soluklaşmaz. `disabled`: opaklık 0,45.
- Bir satırda iki düğme (çekim önizleme): `gap` 12, ikisi de `flex: 1`, birincil sağda.
- Alt sayfalarda ikincil düz düğmenin biçimleri: AddChooserSheet "Vazgeç" `minHeight` 50; Tepkiler "Kapat" 52, `#FFFFFF`, kenarsız; giriş `IkincilButon` 52, `card` zemin, kenarsız, basınca 0,75.

### 7.7 Çip

**Koyu seçimli filtre çipi** · `feed/CommunityFilterBar.tsx` (yeni filtre çipi bu kalıpla yazılır):

- Yükseklik 36, `paddingHorizontal` 13, köşe `pill`, `gap` 6.
- Seçili değil: zemin `rgba(255,255,255,0.75)`, 1 px `rgba(17,24,39,0.08)` kenar, yazı 14 700 soft.
- **Seçili:** zemin ve kenar `ink`, yazı `#FFFFFF` 700.
- Basınca 0,7. Satır `gap` 6, `paddingLeft` 16; yatay kaydırılır, seçilen çip görünür alana kayar; sağ kenarda solma (`EdgeFade`).
- a11y: kap `radiogroup` "Paylaşımları süz"; çip `radio` + `checked`.

**Akış gün çipi** · `live/LiveDayPicker.tsx`: aynı görünüm, `paddingHorizontal` 14, satır `gap` 8. "Bugün", "Dün" ve tarih çipi (`calendar` 14 + yazı + `chevron-down` 14; ikonlar soft, seçiliyken `#FFFFFF`, `calendar` kalın). a11y `radiogroup` "Gün seç".

**Stüdyo gün çipi** · `studio/StudioScreen.tsx`: genişlik 58, `paddingVertical` 10, köşe 18, `gap` 2, zemin ve kenar Topluluk çipiyle aynı; üstte gün adı 12 700 soft, altta gün numarası 18/22 700 ink; seçili `ink` zemin, yazılar `#FFFFFF`. Basınca 0,7. a11y `radiogroup` "Gün seç".

**Squad tonlu çip** · `gains/GainsScreen.tsx` (Dönem), `summary/PeriodSummaryScreen.tsx` (Kayıt türü): yükseklik 36, `paddingHorizontal` 15, köşe 18, 1 px `rgba(33,33,33,0.08)` kenar, zemin `rgba(255,255,255,0.7)`, yazı 14/18 700 soft. **Seçili:** zemin squad açık tonu, kenar squad rengi, yazı ink 700. Basma efekti yok. Satır `gap` 8, yatay kaydırılır. a11y `radiogroup` "Dönem" / "Kayıt türü".

**Bilgi çipi** (`today/GreetingSection.tsx`: program günü, sprint, ekip): yükseklik 30, `paddingHorizontal` 11, köşe 15, `gap` 6, zemin `rgba(255,255,255,0.78)`, ikon 14 ink (soluk hâlde soft) + 13 700 ink. Ekip çipi: zemin squad açık tonu, 8'lik squad noktası, yazı squad rengi. Satır sarar, `gap` 6. Basılamaz.

**Etiket hapı** (`records/TagList.tsx`): "#etiket", köşe `pill`, `padding` 4/10, zemin `disabled`, 12/16 400 ink. Satır sarar, `gap` 6.

### 7.8 Segment kontrol

İki ayrı uygulama vardır. Talep detayındaki Detay / Sohbet sekmeleri 21 Aralık'ta kalktı (talepte sohbet yok).

**Talep listesi, Tümü / Açık / Süreçte / Çözüldü** (`requests/MyRequestsFilterBar.tsx`):

- Kap: row, `padding` 4, köşe 16, zemin `rgba(237,239,244,0.9)`, `gap` 2, `tablist`.
- Sekme: `flex` 1, `minHeight` 40, köşe 12, `gap` 5. Seçili sekme `card` zemin + gölge `#1E2228` · .10 · 6 · (0,2); kayma animasyonu yok.
- Yazı 14 700 soft, seçili ink. Sayı 12 700 `#9AA0AC`, seçili `accent`.
- a11y: `role="tab"`, `selected`, etiket "Açık, 3 talep".

**Görsel düzenleyici, Kırp / Filtre** (`records/block-editor/ImageEditSheet.tsx`): kap ortalı, `padding` 4, köşe 22, zemin `rgba(33,33,33,0.06)`; sekme 36, `paddingHorizontal` 18, köşe 18; seçili `#FFFFFF`; yazı 14/18 700 soft, seçili ink; animasyon yok.

### 7.9 Açılan menü · `ui/glass/GlassMenu.tsx`

Seçim çip satırıyla değil menüyle yapılır.

- **`field` tetikleyici** (`records/EntryKindSelector.tsx`, tür seçimi): cam `clear` köşe 18, `minHeight` 52, `paddingHorizontal` 16, `gap` 10. Solda 28'lik renkli nokta halkası (tür rengi %15 + 16'lık nokta), seçili ad 16/22 700 ink (placeholder soft), sağda `chevron-down` 20 soft. Menü tetikleyicinin **olduğu yerde** açılır, aynı genişlikte.
- **`round` tetikleyici** (talep listesinde tür filtresi, talep detayında işlemler): cam daire 48, içinde verilen ikon. Varsayılan dışı filtre seçiliyse içte sağ üstte (8, 8) 10'luk `accent` nokta, 1,5 `#FFFFFF` kenar. Menü 8 pt altında, sağa hizalı, genişlik 248.
- Açılış: `spring` (speed 12, bounciness 10), ölçek 0,92 → 1, opaklık 0 → 1 (`round`'da yukarıdan 8 pt kayarak). Kapanış 160 ms.
- **Menü:** cam `clear` köşe 22, `padding` 8, `gap` 2. İsteğe bağlı başlık 12 700 soft (`padding` 12 yatay, 8 üst, 4 alt).
  - Seçenek: `minHeight` 48, köşe 16, `paddingHorizontal` 12, `gap` 12. Solda 28'lik ikon kutusu (köşe 9, zemin verilen renk ya da `disabled`). Yazı 16/22 400 ink; seçili 700 ve zemin `rgba(250,183,88,0.22)`; sağda `check` 20 bold `accent`. Tehlikeli seçenek yazısı `err`. Basınca 0,7; pasif 0,45.
- Aktif filtre **nokta** ile gösterilir; düğme amber'e boyanmaz.

### 7.10 Arama çubuğu · `ui/glass/GlassSearchBar.tsx`

- Cam `clear` köşe 24, yükseklik 48, `paddingHorizontal` 16, `gap` 10. Solda `search` 20 soft (odakta ölçek 1,15 ve −8°). Girdi 16 400 ink, placeholder soft. Yazınca 24'lük temizle dairesi (`rgba(33,33,33,0.08)`, `close` 16 ink, dokunma alanı 44); yazı yokken yer kaplamaz. Odakta çubuk 1,025 büyür.
- Topluluk'ta yazdıkça süzer (400 ms bekleme, en az 2 harf); Enter gerekmez.
- Topluluk'ta başlıktaki arama düğmesiyle açılır (44 cam daire, `search`/`close`), başlığın altına sağdan büyüyerek gelir (`scaleX` 0,12 → 1); boşken arkadaki liste `BlurView` 5 ile bulanıklaşır, dokununca arama kapanır. Talepler'de 48'lik yuvarlak düğmeyle açılır.

### 7.11 Form alanı · `ui/glass/GlassField.tsx`

- Kap `gap` 6. Üst satır: etiket 15/20 700 ink, sağda isteğe bağlı ipucu/sayaç 12/16 400 soft.
- Kutu: köşe 14, 1,5 `faint` kenar, zemin `rgba(255,255,255,0.92)`, `minHeight` 52. Girdi `paddingHorizontal` 16, `paddingVertical` 14, 16/22 400 ink, placeholder soft.
- Çok satırlı: köşe 16, 2 px `ink` kenar, `minHeight` alanın işine göre (72 / 80 / 96 / 140).
- Odak: kenar `accent`. Hata: kenar `err` + altında 13/18 700 `err`, `accessibilityLiveRegion="polite"`.
- Kayıt formu sayacı: "1.234 / 2.000" (Türkçe binlik); sınırın %90'ından sonra `err`. Proje önerisi alanlarında "N / sınır".
- **Gruplu alan** (`requests/RequestForm.tsx`, yeni talepte başlık + açıklama): `card` zemin, köşe 20, 1 px şeffaf kenar (hatada `err`), satırlar arası hairline `rgba(33,33,33,0.12)` ayraç. Başlık satırı `minHeight` 54, `paddingHorizontal` 16, `gap` 10; başlık girdisi 17 700 ink, sağda kalan karakter 12 400 `#A9AFBA`. Açıklama 16/23 400, `minHeight` 150. Placeholder `#A9AFBA`. Odakta kenar değişmez. Hata metni altta 13/18 700 `err`.
- **Editör girdileri** (başlık, yazı bloğu) kutusuzdur: zemin yok, placeholder `#B8BDC9`; kazanım girdisinde `#9AA1AE`. Bkz. 8.9.

### 7.12 Alt sayfa

**Onay penceresi** (`ui/glass/GlassSheet.tsx`): silme, çıkış, iptal gibi geri alınamaz işler.

- Modal `slide`, perde `rgba(30,34,40,0.32)` (dokununca kapanır, a11y "Kapat").
- Sarmalayıcı `padding` 12, alt 22.
- Cam `clear` köşe 28, `padding` 20, `gap` 12, ek zemin `rgba(255,255,255,0.7)`.
- Başlık 20/26 700 ink, açıklama 15/22 400 soft.
- Onay: `minHeight` 52, köşe 26. `danger` (varsayılan) → `err` zemin + `#FFFFFF` 16 700; `primary` → `accent` + ink. `busy` iken düğme pasif ve opaklık 0,8 (spinner yok).
- "Vazgeç": ikincil düz düğme (7.6). Basınca iki düğme de 0,8.

**Seçim / bilgi sayfası** (aynı kabuk: perde, sarmalayıcı `padding` 12, cam `clear` köşe 28):

- Ekle seçimi: bkz. 7.5.
- Gün seç (`live/LiveDayPicker.tsx`): alt 22, `padding` 20, `gap` 14, ek zemin `rgba(255,255,255,0.78)`, başlık 20/26 700; "Hareketi azalt" açıkken `fade`. En altta "Vazgeç".
- Tepkiler (`reactions/ReactorsSheet.tsx`): alt `insets.bottom + 12`, `paddingHorizontal` 20, üst 12, alt 20, `gap` 12, ek zemin `rgba(255,255,255,0.7)`, `maxHeight` %75. Üstte tutamaç 40 × 4, köşe 2, `rule`. Başlık "Tepkiler" 18/24 700. En altta "Kapat" (52, `#FFFFFF`, kenarsız).

**Tam sayfa kart** (`live/LivePostSheet.tsx`, Anlık paylaşım ayrıntısı): `presentationStyle="pageSheet"`, zemin `paper`, tutamaç 40 × 5, köşe 3, `rule`; üst satırda 36'lık kapat dairesi (`rgba(118,118,128,0.14)`, `close` 18 ink).

**Ayarlar sayfası** (`profile/SettingsSheet.tsx`): Modal `fade`; arkada koyu bulanıklık (`BlurView` 18, dark). Alttan `#F4F5F8` sayfa, üst köşeler 28, `paddingHorizontal` 16, üst 10, `gap` 10; tutamaç 38 × 5, köşe 3, `rgba(33,33,33,0.18)`; başlık 22/28 700. Satır grubu `card` köşe 18, satır `minHeight` 56.

Taslak silme (`today/DraftSection.tsx`) ve yorum silme (`comments/CommentList.tsx`) onayı sistem `Alert`'i ile sorulur. Talep detayı ve talep düzenlemede hata bildirimleri de `Alert`'tir. Diğer geri alınamaz işler GlassSheet ile onaylanır.

### 7.13 Toast · `ui/ToastHost.tsx`

- Alt barın 8 pt üstü, `left`/`right` 16. Cam `clear` köşe 24; içerik `minHeight` 46, `paddingHorizontal` 20, `gap` 12.
- İkon her zaman `check` 18 bold ink. Yazı 15/20 700 ink.
- Aşağıdan 40 pt kayarak gelir, 180 ms'de kaybolur. Süre varsayılan 2,6 sn; talep gönderildi toast'ı 4 sn; profil resmi hataları 4,5 sn. Ekran okuyucuya okunur, dokunuşu engellemez.
- Kullanım: tamamlanan iş ("Kaydedildi", "Paylaştın! Akış'ta görünüyor.", "Profil resmi kaydedildi") ve kısa süreli hata ("Kamera açılmadı, bir daha dener misin?", "İptal olmadı, bir daha dener misin?", "Silinemedi; tekrar dener misin?").

### 7.14 Boş ve hata durumu · `ui/StatusMessage.tsx`

- Ortalı, `gap` 8, `paddingHorizontal` 24, `paddingVertical` 32. İsteğe bağlı ikon 28 soft (`wifi-off` bağlantıda, konuya uygun ikon boşta).
- Başlık 17/24 700 ink; gövde 15/22 400 soft; isteğe bağlı tek eylem (`marginTop` 8): cam `clear` köşe 22, `minHeight` 44, `paddingHorizontal` 20, 14/20 700 ink; basınca 0,7.
- **Boş durum kartı:** düz cam köşe 28, ortalı.
  - Kazanımlar: `paddingVertical` 28, `paddingHorizontal` 20, `gap` 8; 52'lik **daire** ikon kutusu (deneyim zemini, `star` 24 bold), başlık 17/22 700, metin 14/20 400 soft.
  - Kazanım özeti: `padding` 22, `gap` 10; 52'lik ikon kutusu köşe 18 (squad açık tonu, `journal` 24 squad rengi), başlık 17/22 700, metin 14/21 400 soft.
- **Bölüm içi hata** (`today/TodaySection.tsx`): row, `gap` 8, `padding` 14, köşe 18, zemin `rgba(255,255,255,0.7)`, `wifi-off` 18 soft + "Bu kısım şu an gelmedi." 14 400 soft + "Tekrar dene" (14 700 `accent`, `hitSlop` 10). `accessibilityRole="alert"`.
- **Bağlantı yok bandı** (Topluluk listesinin üstü, eski veri gösterilirken): düz cam köşe 18, `marginBottom` 12; satır `paddingHorizontal` 16, `paddingVertical` 14, `gap` 12; `wifi-off` 20 soft + 15/19 700 ink "Bağlantı yok. Topluluk en son HH:MM'de güncellendi, Aşağı çekip tekrar dene."
- Hata metni iç ayrıntı içermez; ayrıntı `console.error`'a yazılır.

### 7.15 Yükleniyor

- Topluluk ilk yüklemesi: `SkeletonCard` × 3 (`card`, köşe 18, `padding` 16, `gap` 12, Gölge 1; 36'lık daire + %45 / %30 çizgiler (10 yükseklik, köşe 5, `gap` 6) + 44'lük blok (köşe 10), hepsi `disabled`, hareketsiz).
- Bölüm ya da tek kart yüklenirken `ActivityIndicator` rengi **ink**; bölüm içinde `paddingVertical` 16, a11y "{Bölüm} yükleniyor".
- Sonraki sayfa: listenin altında ink spinner, `minHeight` 56, `paddingVertical` 12.
- Aşağı çekip yenileme: `RefreshControl tintColor={ink}`.

### 7.16 Bölüm kabuğu · `today/TodaySection.tsx`

Sayfa içi her bölüm (Bugün'deki bölümler ve benzeri yeni bölümler):

- Kap `gap` 10. Başlık satırı: row, `space-between`, `paddingHorizontal` 4. Başlık 17/22 700 ink (`header`); sağda isteğe bağlı bağlantı 14 700 **`accent`** ("Tümü"), `accessibilityRole="link"`, `hitSlop` 10.
- Göstereceği bir şey yoksa bölüm **hiç çizilmez** (boşluk bırakmaz).
- Yükleniyor ve hata: 7.15 ve 7.14 (bölüm içi hata).

### 7.17 Rozetler ve haplar

| Rozet | Görünüm |
|---|---|
| **Tür rozeti** (`records/EntryKindBadge.tsx`) | Hap, `paddingVertical` 5, sol 10, sağ 12, `gap` 4; tür ikonu 13 bold + 13/18 700; tür rengi + tür zemini |
| **Program dışı gün** (`records/OffProgramTag.tsx`) | Hap, `padding` 4/10, `yumusak` zemin, 12/16 700 `#8A5300` |
| **Katılım hapı** (Bugün etkinlik kartı) | Program dışı gün ölçüsünde; katıldı/online/mazeretli `yumusak` + `aink`, katılmadı `disabled` + `soft` |
| **Talep durum hapı** (liste, `MyRequestsList.tsx`) | Yükseklik 22, köşe 11, `paddingHorizontal` 8, `gap` 5; 6'lık nokta + 11 700; durum zemini + durum rengi |
| **Talep durum rozeti** (detay, `RequestBadges.tsx` `RequestStatusBadge`) | Hap, `padding` 6/14, 13/16 700; durum zemini + durum rengi |
| **Akış'tan** (`feed/FeedCard.tsx`) | Hap, `padding` 4/8, `gap` 4, `yumusak`, `camera` 12 bold + 12/16 700 ink |
| **Sayı hapı** (Talepler link kartı) | `minWidth` 26, yükseklik 26, `paddingHorizontal` 8, köşe 13, `accent` zemin, 13 700 ink |
| **Kendi tepkin** (FeedCard zaman satırı) | 24'lük hap (`minWidth` 24), köşe 12, `yumusak`, emoji 13/18 |
| **Yorum sayısı** (`comments/CommentList.tsx`) | `minWidth` 24, yükseklik 22, köşe 11, `yumusak`, 12 700 `aink` |
| **Yayından kaldırıldı** (`records/RemovedNotice.tsx`) | Kutu köşe 8, `padding` 10/12, `gap` 4, zemin `#FDECEC`; başlık 13/18 700 `#A11B1B`, gerekçe 14/20 400 `#5C1010`, not 12/16 400 `#5C1010` |

### 7.18 Kartlar

**Topluluk kartı** (`feed/FeedCard.tsx`):

- Kâğıt kart: `card`, köşe 18, `padding` 16, `gap` 12, Gölge 1 (`CARD_SHADOW`), `overflow: hidden`. Solda tam yükseklikte 4 pt **tür rengi şeridi** (anlık paylaşımda yok).
- Başlık satırı (`gap` 12): Avatar 40 · ad 16/20 700 **soft** · altında squad adı 13/18 700 soft · sağ üstte tür rozeti (ya da "Akış'tan").
- Gövde (`gap` 8): solda metin 16/23 400 ink (görsel varsa en çok 5 satır, yoksa 4) + etiketler + zaman satırı (en alta yaslı, sütun `gap` 10); sağda görsel destesi (7.19).
- Anlık paylaşımda: metin, altında tam genişlik fotoğraf (köşe 14, oran 1–1,25 yatay, yer tutucu `rgba(118,118,128,0.12)`), sonra zaman satırı.
- Zaman satırı (`gap` 8): 13/18 400 soft "Bugün · 14:30" / "Dün · 16:40" / "3 Ara · 11:05" + kendi tepkin hapı. Sayı ya da tepki listesi kartta gösterilmez.
- Dokun → kayıt detayı (anlık paylaşımda Akış). Uzun bas (350 ms) → hızlı tepki balonu + `longPressHaptic`. Basınca ve balon açıkken opaklık 0,7.

**Bugün kayıt kartı** (`gunluk/LayeredRecordCard.tsx`): kat kat dizilen sayfalar.

- Dış: köşe 18, `card`, gölge `#1E2228` · .10 · 12 · (0,−3). İç zemin **tür zemini**, `paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 16, `gap` 12.
- Başlık (yükseklik 36, `gap` 10): 36'lık daire (`rgba(255,255,255,0.8)`) içinde tür ikonu 16 bold tür rengi · tür adı 16/20 700 tür rengi · program dışıysa etiket.
- Gövde: metin 16/23 400 ink (görselliyse 3, değilse 4 satır), etiketler, paylaşılma zamanı 13/18 400 soft; sağda compact deste.
- Kapalı kat 60 pt görünür, alttakine 18 pt biner; açık katlar arası 12. Kapalıya dokun → açılır; açığa dokun → detay. Basınca 0,85.

**Kayıt kartı (liste)** (`records/RecordCard.tsx`, Kazanım özeti): `card`, köşe 18, row, `gap` 12, `padding` 12, Gölge 1 değerleri. Solda 92 × 92 görsel (köşe 12, yer tutucu `disabled`, yüklenmezse `image` 28 soft); birden çoksa sağ altta toplam sayı hapı (`rgba(33,33,33,0.72)`, 12/18 700 `#FFFFFF`). Sağda (`gap` 8) tür rozeti + program dışı etiketi, metin 15/22 400 ink (3 satır), etiketler, meta 12/16 400 soft. Basınca 0,7.

**Etkinlik kartı** (Bugün, `gunluk/GunlukScreen.tsx`): `card`, köşe 18, `padding` 14, row, `gap` 14, Gölge 1. 40'lık ikon kutusu (köşe 12, `yumusak`, `calendar` 18 `aink`). Metin 16/22 700 ink "10:00–12:00 · Başlık". Altında katılım hapı (7.17).

**Link kartı** (Profil'de Talepler `profile/RequestsLink.tsx`, Kazanımlar `gains/GainsLink.tsx`, Kazanım özeti `summary/PeriodSummaryLink.tsx`):

- Düz cam köşe 28, `padding` 18, row, `gap` 14; basınca 0,8.
- 52'lik ikon kutusu köşe 16. Kazanımlar: deneyim zemini + `star` 22 bold deneyim rengi. Talepler: squad açık tonu + `chat` 22 bold squad rengi. Kazanım özeti: squad açık tonu + `star` 24 bold squad rengi.
- Başlık 17/22 700 ink; alt satır 13/18 400 soft (Talepler ve Kazanımlar tek satır, Kazanım özeti 2 satır). Talepler'de açık talep varsa sayı hapı; Kazanımlar'da sayı başlığın yanında 15 700 soft. Sağda `chevron-right` 20 soft.
- Kazanım özetinde üst etiket 11 700, `letterSpacing` 0.6, soft, büyük harf dönem adı (ör. "SPRINT 3").

**Vurgu kartı** ("Bugünün sayfası"): bkz. 8.3.7.

### 7.19 Görsel destesi · `feed/FeedImageStack.tsx`

- Kart 100 × 124, köşe 30 (sahne 132 × 146); compact 84 × 104, köşe 24 (sahne 104 × 116). 3 pt `#FFFFFF` çerçeve, iç köşe −3, yer tutucu `disabled`, gölge `#212121` · .18 · 6 · (0,3).
- Eğim (önden arkaya): 1 görsel 0° · 2 görsel −5° (x −6, y 4) / 8° (x 10, y −6) · 3 görsel −4° (x −4, y 6) / 9° (x 12, y −6) / −12° (x −12, y −4).
- Üçten fazlaysa sağ altta "+N" hapı (`rgba(33,33,33,0.72)`, `padding` 3/8, 13/16 700 `#FFFFFF`).
- Görsel yüklenmezse kartta `image` 24 soft.

### 7.20 Tepkiler ve yorumlar

- **Hızlı tepki balonu** (`feed/QuickReactionPopup.tsx`): 👍 ❤️ 🎉 👏 ✅ ❌. Balon 312 × 62 (`padding` 8, `gap` 4), `card`, köşe `pill`, hairline `rule` kenar, gölge `#1E2228` · .18 · 18 · (0,8); parmağın 84 pt üstünde (yer yoksa 32 pt altında). Öğe 46 daire, emoji 28/36; seçili `yumusak` + 1 px `accent`; basınca `rgba(118,118,128,0.12)`. Seçim `selectionHaptic`, aynı emoji tepkiyi geri alır.
- **Tepki çipi** (`reactions/ReactionBar.tsx`, kayıt detayı): `minHeight` 40, `minWidth` 48, `paddingHorizontal` 10, `gap` 4, hap, 1 px `rule`, `card`; emoji 18/28 + sayı 13/16 700 soft. Kendi tepkin `yumusak` + `accent` kenar, sayı `aink`. Basınca 0,7; pasif üyede 0,5 ve dokunulmaz. Satır `gap` 8, sarar.
- **Akış tepki çipi** (`live/LiveReactionRow.tsx`): aynı görünüm, `minWidth` 52; 👍 ❤️ 🎉 👏.
- **Yorum balonu** (`comments/CommentList.tsx`): satır `gap` 10; Avatar 34 + balon (`rgba(255,255,255,0.78)`, köşe 18, sol üst köşe 2, 1 px `rgba(33,33,33,0.05)`, `padding` 14/10, `gap` 3). Kendi yorumun ve kayıt sahibininki `yumusak` zemin + `rgba(250,183,88,0.55)` kenar. İçinde ad 14/19 700 ink, zaman 12 400 soft, gövde 15/21 400 ink; kendi yorumunda "Sil" 12 700 soft. Bölüm başlığı 18/24 700 + yorum sayısı hapı.
- **Yorum yazma** (`comments/CommentComposer.tsx`): alta sabit cam `clear` çubuk (köşesiz), üstte hairline `rgba(33,33,33,0.08)`; `paddingHorizontal` 14, üst 10, alt `max(insets.bottom, 10)`, `gap` 10. Avatar 32 + alan (köşe 20, `rgba(255,255,255,0.9)`, 1 px `rgba(33,33,33,0.08)`, `minHeight` 40, `maxHeight` 112; girdi 15/20 400 ink, placeholder soft; sağ altta kalan karakter 10 400 soft) + 40'lık gönder dairesi (`accent` + `send` 18 bold ink; boşken `disabled` + soft).

### 7.21 Görsel görüntüleyici ve kamera

- **Görüntüleyici** (`ui/ImageViewerModal.tsx`, `records/RecordImageViewer.tsx`): `fade` tam ekran, zemin `#000`, görsel `contain`. Sağ üstte "Kapat" hapı (`minHeight` 48, `paddingHorizontal` 16, köşe 24, `rgba(0,0,0,0.6)`, 15 700 `#FFFFFF`). Birden çok görselde "i / n" hapı (`padding` 6/12, köşe 16, `rgba(0,0,0,0.6)`, 15 700 `#FFFFFF`). Altta ipucu "İki parmakla büyüt, çift dokunarak yakınlaş" 13 400 `rgba(255,255,255,0.7)`. En çok 5×, çift dokunuş 2,5×.
- **Kamera** (`camera/CameraCapture.tsx`): tam ekran `#000000`, 9:16 önizleme. Deklanşör 76'lık halka (4 px `#FFFFFF`) + 58'lik `#FFFFFF` daire; pasifken 0,4. Üst ve alt haplar: `minHeight` 44, `paddingHorizontal` 16, köşe 22, `rgba(0,0,0,0.5)`, 16 700 `#FFFFFF`. Yazılar AppText ile (sistem fontu değil). Hata: köşe 10, `padding` 10/14, `hataZemin` + 14 `err`.
- **Çekim önizleme** (`camera/CaptureReview.tsx`): altta siyah şerit, `gap` 12, `paddingHorizontal` 20, üst 16, alt `insets.bottom + 24`; "Yeniden çek" (ikincil cam) + "Kullan" (birincil), ikisi `flex: 1`.
- **İzin yok ekranı** (`camera/CameraPermissionNotice.tsx`): 64'lük cam ikon kutusu (köşe 32, `image` 28 `accent`), başlık 26/32 700 ink, metin 15/23 400 soft, birincil "Ayarları aç" + ikincil cam "Görselsiz devam et" (profil resminde "Vazgeç").

### 7.22 Bilgi ve uyarı kutuları

- **Bilgi:** düz cam köşe 14, `padding` 14, 14/20 400 ink (kayıt oluşturma ve düzenleme ekranlarındaki uyarılar).
- **Hata:** köşe 14, `padding` 12, zemin `hataZemin`, 14/20 700 `err`, `accessibilityRole="alert"` (talep formu).
- **Satır içi bilgi** (rezervasyon, QR): row, `gap` 8, `paddingHorizontal` 4, ikon 16 soft (`clock` / `pin`) + 13/19 400 soft.
- **Bir kez gösterilen bilgi** (`records/PassiveNotice.tsx`, pasif üye): köşe 8, sol 14, sağ 4, dikey 4, zemin `disabled`, `gap` 8; 13/18 700 ink + "Tamam" bağlantısı (14 700 `aink`, 44 × 44; basınca 0,6).

---

## 8. Ekranlar

Her ekran için: rota, nereden açıldığı, yukarıdan aşağı sıra, her öğenin ölçüsü, durumlar ve metinler. Metinler birebirdir; değiştirmek için bu dosya güncellenir.

### 8.1 Akış haritası

```
Giriş (e-posta → kod) ──► Bugün (açılış)
                           ├─ sağ üst: Bildirimler · Profil
                           │                          ├─ Ayarlar · Çıkış
                           │                          ├─ seri ─► Lider tablosu
                           │                          ├─ Talep ve Geri Bildirimler ─► Talep detayı · Yeni talep (tür ► yaz) · Talebi düzenle
                           │                          ├─ Kazanımlar ─► Kazanım özeti
                           │                          └─ Kazanım özeti
                           ├─ QR okut (etkinlik kartından)
                           └─ kayıt kartı ─► Kayıt detayı ─► Kaydı düzenle
Alt bar: Bugün · Akış · [+] · Topluluk · Stüdyo
   [+] ─► Ekle seçimi ─► Yeni kayıt (tür ► yaz ► kutlama) | Anlık paylaş
   Akış ─► paylaşım ayrıntısı (sayfa)
   Topluluk ─► Kayıt detayı (Akış'tan gelen paylaşım ─► Akış)
   Stüdyo ─► Rezervasyon isteği
```

### 8.2 Giriş

**8.2.1 E-posta** (`/giris`)

- Sıra: renkli başlık alanı (logo, "Hoş geldin", "Günlüğüne devam etmek için giriş yap") → form (uyarı kutusu, "E-posta" alanı, alan hatası, "Kod gönder", alt not).
- Başlık alanı: yükseklik `insets.top + 300`, durum çubuğunun arkasına taşar (durum çubuğu açık renk yazı), alt kenarı 44 pt dalga. Zemin `accent` degrade: üstte %78 opaklık, altta rengin %6 koyulaştırılmışı (yön x 0 → 0,4, y 0 → 1); üstünde `#FFFFFF` %10 ikinci dalga ve iki `#FFFFFF` daire (r 70 %7 sağ üstte, r 46 %6 solda). İçerik `paddingTop` `insets.top + 34`, `paddingHorizontal` 24, ortalı.
- Logo 64 × 70 altıgen (`#FFFFFF` %22 dolgu, `#FFFFFF` %60 kontur 3), içinde `journal` 28 bold `#FFFFFF`. Başlık `marginTop` 16, 32/38 700 −0.6 `#FFFFFF`; alt başlık `marginTop` 6, 15/21 400 `rgba(255,255,255,0.88)`, `maxWidth` 320.
- Form: ekran kenarından 24, `paddingTop` 20, `gap` 6. Klavye açılınca `KeyboardAvoidingView` (iOS `padding`).
- Alan: GlassField "E-posta", placeholder "ad@ornek.com", e-posta klavyesi, `returnKeyType="send"`.
- "Kod gönder": birincil 52 (turuncu cam), `marginTop` 20; e-posta geçersizken pasif; gönderirken "Kod gönderiliyor"; bağlantı hatasından sonra "Tekrar dene".
- Alt not: 13/19 400 soft ortalı, `marginTop` 20: "Şifre yok. Divizyon’a kayıtlı e-postana 8 haneli bir kod göndeririz."
- Uyarı kutusu: düz cam (`flat`) köşe 18, `marginBottom` 20, iç `padding` 14/12, `gap` 10; isteğe bağlı `wifi-off` 20 `err` + 14/20 700 `err` metin. Alan hatası: `marginTop` 8, 13/19 700 `err`.
- Hatalar: bağlantı yok → uyarı kutusu (`wifi-off`) "İnternet bağlantısı yok. Bağlandığında tekrar dene." · çok deneme → uyarı kutusu "Çok fazla deneme yaptın. Biraz bekleyip tekrar dene." · kayıtsız → alan hatası "Bu e-posta Divizyon’da kayıtlı değil. Programa kaydolduğun adresi dene." · bilinmeyen → alan hatası "Kod gönderilemedi. Biraz sonra tekrar dene."

**8.2.2 Kod** (`/giris/kod`)

- Başlık alanı e-postadakiyle aynı: "Kodu gir", alt başlık "{gizli e-posta} adresine 8 haneli bir kod gönderdik.", sol üstte geri (44'lük alan, `top` `insets.top + 6`, `left` 12; `chevron-left` 24 bold `#FFFFFF`, a11y "E-postayı değiştir").
- Bu telefonda aynı e-postayla önceden girildiyse ekranın vurgu rengi o kişinin squad rengi olur (başlık degradesi, sıradaki kutu, düğme, bağlantı) ve alt başlığın altında squad hapı çıkar: `marginTop` 10, `padding` 10/5, hap, `rgba(255,255,255,0.2)`; 7'lik `#FFFFFF` nokta + squad adı 13/17 700 `#FFFFFF`.
- 8 kod kutusu: satır `gap` 6, her biri `flex: 1`, yükseklik 54, köşe 14, 1,5 kenar `rgba(33,33,33,0.1)`, zemin `rgba(255,255,255,0.75)`; dolu kutu kenar `rgba(33,33,33,0.22)`, zemin `#FFFFFF`; sıradaki kutu 2 px `accent` (squad rengi varsa o); hata `err`. Hane 22/28 700 ink. Tek gizli girdi, `oneTimeCode`, `number-pad`, otomatik odak.
- "Giriş yap" birincil 52; 8 hane olana kadar pasif; doğrularken "Doğrulanıyor". Squad renginde: dolu hap 52, köşe 26, zemin squad rengi, yazı 17/22 700 `#FFFFFF`, aynı renkte gölge (%28, r 12, y 6); pasif 0,45, basınca 0,85.
- Altında ortalı satır (`marginTop` 4, `gap` 6): "Kod gelmedi mi?" + "Tekrar gönder · 0:42" (ikisi de 14/20 400 soft, 60 sn sayaç) → süre bitince "Tekrar gönder" bağlantısı (14/20 700, vurgu rengi: `accent` ya da squad rengi; `paddingVertical` 12 ile 44 yükseklik); gönderirken "Gönderiliyor…".
- Hatalar: yanlış ya da süresi dolmuş → kutular kırmızı + alan hatası "Kod yanlış ya da süresi dolmuş. Tekrar dene ya da yeni bir kod iste." · bağlantı yok → uyarı kutusu "İnternet bağlantısı yok. Bağlandığında tekrar dene." · çok deneme → uyarı kutusu "Çok fazla deneme yaptın. Güvenliğin için biraz bekleyip yeni bir kod iste." · bilinmeyen → alan hatası "Giriş yapılamadı. Biraz sonra tekrar dene."
- Başarı → Bugün.

**8.2.3 İzin yok** (`giris/IzinYokEkrani.tsx`): ekran `paddingHorizontal` 16, `paddingBottom` 24; orta blok dikeyde ortalı, `gap` 14. 64'lük cam ikon kutusu (`clear`, köşe 32; `profile` 28 `aink`), başlık `marginTop` 10, 26/32 700 ink, metin 15/23 400 soft; altta ikincil düğme "Çıkış yap" (52 hap, köşe 26, zemin `card`, 16 700 ink, basınca 0,75), not `marginTop` 12, 14 400 soft ortalı "Bir sorun olduğunu düşünüyorsan program ekibine yaz."
- Rol yok: "Hesabına henüz rol atanmamış" / "Giriş yaptın ama Günlük’ü kullanmak için bir rolün olması gerekiyor. Program ekibi rolünü tanımlayınca buradan devam edebilirsin."
- Direktörlük: "Direktörlük hesabıyla kayıt oluşturulmuyor" / "Günlük’te kayıt oluşturma katılımcılara, mentorlara ve program ekibine açık. Kayıtları web panelinden takip edebilirsin."

### 8.3 Bugün (`/(tabs)/index`, açılış)

#### 8.3.1 Sıra

ScrollView: `paddingHorizontal` 16, `paddingTop` 16, `paddingBottom` 104, `gap` 14. Yukarıdan aşağı (PDF 04):

1. Selamlama + HeaderActions
2. Bir kez gösterilen pasif üye bilgisi (yalnız pasif)
3. Etkinlik katılım kartı (yalnız aktif üye, o gün etkinlik varsa)
4. Takvim kartı
5. Lejant
6. Son kaldığın nokta (taslak varsa)
7. Bugünün sayfası (bugün kayıt yoksa)
8. Durum
9. Günün kazanımları
10. Seçili günün etkinlikleri ve kayıtları

Göstereceği bir şey olmayan bölüm yer kaplamaz. Aşağı çekince her bölüm kendi verisini yeniden yükler (ink yenileme göstergesi). Takvim kartı ekrandan çıkınca üstte **yapışkan hafta şeridi** belirir.

Bölüm kabuğu: `gap` 10; başlık 17/22 700 ink, `paddingHorizontal` 4; sağdaki bağlantı 14 700 `accent`. Bölüm yüklenirken ink spinner (`paddingVertical` 16). Bölüm yüklenemezse yerinde kutu (köşe 18, `rgba(255,255,255,0.7)`, `padding` 14, `gap` 8): `wifi-off` 18 soft + "Bu kısım şu an gelmedi." 14 400 soft + "Tekrar dene" bağlantısı.

#### 8.3.2 Selamlama

- ScreenHeader: başlık **"Selam, {Ad}."** (ad yoksa "Selam."), en çok 2 satır; sağda HeaderActions. Blok `gap` 4.
- Altında günün cümlesi 15/20 400 soft (İstanbul saatine göre): 05:00–10:59 "Yeni bir gün, yeni bir adım." / "Bugün neyi ileri taşıyorsun?"; diğer saatler "Bugün ne yaşadın?" / "Bugün neyi ileri taşıdın?" (çift gün ilki, tek gün ikincisi).
- Çipler (`marginTop` 8, `gap` 6, satır sarar): yükseklik 30, `paddingHorizontal` 11, köşe 15, zemin `rgba(255,255,255,0.78)`, iç `gap` 6, yazı 13 700 ink. Program günü (`calendar` 14 ink, "{N}. gün"; program dışıysa "Program dışı gün", ikon ve yazı soft), sprint (`flag` 14 ink, sprint adı), ekip (zemin squad açık tonu, 8'lik squad rengi nokta + ad squad renginde).
- Veri gelene kadar çipler görünmez; ayrı yükleme göstergesi yok.

#### 8.3.3 Etkinlik katılım kartı

- Cam `clear` köşe 24, `padding` 18, `gap` 12. Katılım kaydedilmemişse 1,5 `accent` kenar (vurgu kartı).
- Satır `gap` 14: 48'lik rozet (köşe 16; bekliyorsa `accent` + `qr` 24 ink, katıldıysa `#E2F4EA` zemin + `check` 24 bold `#23955A`).
- Metin bloğu `gap` 2: üst yazı 13/18 700 `accent` "Bugün etkinlik var · 10:00–12:00", başlık 18/24 700 ink (2 satır).
- Bekliyorsa: 14/20 400 soft "Alana gelince ekrandaki QR’ı okut, katılımın kaydedilsin." + birincil 52 "QR okut" (`qr` 20 ink) → `/scan`.
- Katıldıysa: `check` 16 bold `#23955A` + "Buradasın · katılımın kaydedildi" 14 700 `#23955A` (`gap` 6).
- Okutma ekranından dönünce kart yeniden yüklenir. Yükleme başarısızsa kart görünmez.

#### 8.3.4 Takvim kartı

- Kâğıt kart: `card`, köşe 22, `paddingTop` 10, `paddingHorizontal` 8, `paddingBottom` 10, Gölge 1.
- **Ay satırı** (`paddingBottom` 10):
  - Sol, ay/yıl tetikleyici (`minHeight` 44, `paddingLeft` 8, `paddingRight` 4): üstte yıl 12/16 700 soft, harf aralığı 0,6 ("2026"; seçici açıkken "AY SEÇ"), altta ay adı 24/30 700 ink, altında 22 × 4 `accent` çizgi (köşe 2, `marginTop` 2; seçici açıkken ay adı boyunca uzar). a11y "{Ay} {Yıl}, ay ve yıl seç".
  - Sağ (`gap` 8): bugünden uzaktaysa (seçici açık, başka hafta ya da aylıkta başka ay) "Bugün" çipi (`minHeight` 36, `paddingHorizontal` 14, köşe 18, 14/18 700 ink); 38'lik genişlet dairesi (`marginRight` 4, `chevron-down` 18 ink, aylıkta 180° döner; seçici açıkken gizli). İkisinin zemini `disabled` (`bgMuted`). Basınca 0,6. a11y "Bugüne dön", "Aylık takvimi aç" / "Haftalık görünüme dön".
- **Gün başlıkları:** Pt Sa Ça Pe Cu Ct Pz, 12/20 700 soft, `marginBottom` 6. Hafta Pazartesi başlar.
- **Görünüm:** varsayılan haftalık (seçili günün haftası); genişletince aylık. Geçiş `LayoutAnimation` 450 ms (yay, sönüm 0,78).
- **Hücre:** yükseklik 46; gün kutusu 42 × 44, köşe 14, 2 px saydam kenar; rakam 16/20 400 ink.

| Gün durumu | Görünüm |
|---|---|
| Geçmiş, içerik yok | Saydam kutu, rakam ink |
| Gelecek (içerik yok) | Rakam `#B8BDC9` |
| Komşu ay | Rakam `#D3D7DF`; dokununca o aya geçer |
| Program öncesi | Rakam `#B8BDC9`, dokunulamaz |
| Kayıt var | Zemin `yumusak`, rakam 700; sağ üstte (−4/−4) 15'lik ✓ rozeti (`accent`, 1,5 `#FFFFFF` kenar, `check` 9 bold `#FFFFFF`) |
| Kaçırıldı (geçmiş program günü, kayıt yok) | 1,5 **kesik** kenar `#C4C9D4`, dolgu yok |
| Bugün | 2 px `ink` halka |
| Seçili | Zemin `ink`, 2 px `accent` kenar, rakam 700 `#FFFFFF`; ✓ gizli |
| Etkinlik var | Altta (`bottom` 4) 5'lik `aink` nokta (seçiliyken `#FFFFFF`) |

- **Kapak görselli gün** (o güne ait ilk görsel): 44 × 46 alanda 40 × 42 kutu, köşe 12, 2 px `#FFFFFF` çerçeve, zemin `disabled`, gölge (`#212121` %18, r 4, y 2), görsel köşe 10; gün numarasına göre −5° / 3° / −2° / 5° / −3° eğik. Sağ altta tarih hapı (`minWidth` 18, yükseklik 17, köşe 9, `#FFFFFF`, hafif gölge; 11/14 700 ink; seçiliyken zemin `ink` + yazı `#FFFFFF`). Bugün çerçeve `ink`, seçili 2,5 `accent` çerçeve. Etkinlik varsa sol üstte 7'lik `aink` nokta (1 `#FFFFFF` kenar).
- **Sayfa çevirme:** sağa/sola kaydırınca haftalıkta bir hafta, aylıkta bir ay. Eşik 64 pt ya da hız 0,45. Komşu sayfa yanında görünür (yalnız rakamlar, 16 pt arayla), geçerli sayfa 1 → 0,4 solar, komşu 0,4 → 1. 240 ms (ease-out cubic), `pageTurnHaptic`. Gidilemeyen yöne çekince 0,25 oranında ağırlaşıp yerine döner. Program öncesine geri gidilmez. İlk açılışta bir kez 900 ms sonra kısa kaydırma ipucu (genişliğin %18'i, 420 ms, sonra yayla geri).
- **Ay/yıl seçici** (karttaki ızgaranın yerine; `paddingHorizontal` 4, `gap` 14): iki tekerlek (Ay `flex` 1,4, döngülü · Yıl `flex` 1), `gap` 8, yükseklik 200 (5 × 40), arkada tek parça seçim şeridi (köşe 14, `disabled`). Satır 18/24 700 ink, uzaklaştıkça opaklık .45/.2, ölçek .92/.84, 24°/48° 3D döner; program öncesi aylar/yıllar `#B8BDC9`. Altında birincil 48 "Git" (program öncesi seçiliyse "Program başlangıcına git"). Seçince aylık görünüm açılır.
- a11y: hücre "10 Aralık, 2 kayıt, 1 etkinlik, bugün, seçili"; takvim "Haftalık takvim" / "Aylık takvim", ipucu "Sağa ya da sola kaydırarak sayfayı çevir", eylemler "Sonraki hafta"/"Önceki hafta" (aylıkta "Sonraki ay"/"Önceki ay").

#### 8.3.5 Lejant

Satır sarar, `columnGap` 16, `rowGap` 8, `paddingHorizontal` 4; öğe `gap` 6; yazı 12/16 400 soft. Öğeler: 5'lik `aink` nokta "Etkinlik" · 14'lük `yumusak` kare (köşe 5) + 11'lik ✓ rozeti (`check` 7 `#FFFFFF`) "Kayıt var" · 14'lük 1,5 kesik `#C4C9D4` kenarlı kare "Kayıt bırakılmadı". Ekran okuyucudan gizli.

#### 8.3.6 Son kaldığın nokta (taslak)

- Bölüm başlığı "Son kaldığın nokta". Cam `clear` köşe 24, `padding` 16, `gap` 10.
- Üst satır: tür rozeti (tür yoksa "Tür seçilmedi" 13 700 soft); sağda 12 400 soft "Az önce bıraktın" / "{n} dk önce bıraktın" / "{n} sa önce bıraktın" / "Dün bıraktın" / "{n} gün önce bıraktın".
- İlk satır 16/22 400 ink, en çok 2 satır (metin yoksa "Yalnız görsel eklemiştin." soft). Görsel varsa `image` 14 soft + "{n} görsel" 13 400 soft.
- Eylemler (`gap` 16, `marginTop` 4): "Devam et" düğmesi (yükseklik 44, `paddingHorizontal` 18, köşe 22, zemin `accent`, `gap` 8; `pencil` 16 `#FFFFFF` + 15 700 `#FFFFFF`; basınca 0,85) → `/create-record?draft=1`; metin bağlantı "Sil" 15 700 `err` (44 yükseklik) → onay penceresi "Taslak silinsin mi?" / "Yazdıkların geri gelmez." / "Vazgeç" / "Sil" (destructive).

#### 8.3.7 Bugünün sayfası (vurgu kartı)

- Yalnız aktif üyede ve bugün kayıt yokken. Kayıt bırakılınca kalkar.
- Kart: `card`, köşe 28, `padding` 20, `gap` 8, 1,5 `accent` kenar, gölge (`aink` %16, r 12, y 4), `marginTop` 10.
- Bant: üst ortada (`top` −11) 84 × 22, köşe 3, `tape` %92, −3°.
- Üst satır (`gap` 8): 28'lik `yumusak` daire + `pencil` 15 ink; 11/14 900 harf aralığı 0,7 `aink` "BUGÜNÜN SAYFASI" (program dışı: "BUGÜNÜN SAYFASI · PROGRAM DIŞI").
- Başlık 24/30 900 −0.3 ink, `marginTop` 2: "Bugün neler oldu?" (program dışı: "Bugünden aklında ne kaldı?").
- İpucu 15/22 400 soft: "Ne yaptın, ne öğrendin, kimlerle neler konuştun? Birkaç cümle yeter." (program dışı: "Program günü değil ama günlüğün her gün açık. Kısa bir not bile sonra çok işe yarar.").
- Düğme: 52 hap (köşe 26) `accent`, `marginTop` 8, `pencil` 16 + "Günlüğe yaz" 16 700 ink. Bütün kart basılabilir (ölçek 0,985 + opaklık 0,94) → `/create-record`. Düğme ilk 1,4 sn sonra, ardından 7 sn'de bir ±2,5° sallanır (hareket azaltılmışsa sallanmaz).

#### 8.3.8 Durum

- Bölüm başlığı "Durum". Cam `clear` köşe 22, `padding` 14, `gap` 6.
- Üst (`gap` 6): `flag` 18 `accent` + sprint adı 13 700 soft (sprint yoksa "Sprint").
- Değer 28/34 700 ink −0.5 gün + " / {toplam} gün" 15 700 soft. İlerleme çubuğu: yükseklik 8, köşe 4, zemin `yumusak`, dolgu `accent`, `marginTop` 6; a11y `progressbar`.
- Sprint yoksa 12/16 400 soft: "Şu an bir sprint yok; biraz soluklan."

#### 8.3.9 Günün kazanımları

- Bölüm başlığı "Günün kazanımları" + bağlantı "Tümü" → `/gains`.
- Cam `clear` köşe 22, `paddingHorizontal` 16, `paddingVertical` 6.
- Boş: satır `gap` 12, `paddingVertical` 10; 38'lik deneyim açık zemini daire + `star` 18 bold deneyim rengi; "Bugün ne kazandın?" 15 700 ink; "Kaydına tek satır eklersen burada birikir." 13/18 400 soft; aktif üyede 36'lık `yumusak` + düğmesi (`plus` 16 bold `accent`, a11y "Kayıt bırak", basınca 0,6) → `/create-record`.
- Satır: `gap` 12, `paddingVertical` 12, satırlar arası ince ayraç `rgba(17,24,39,0.12)`; 28'lik tür açık zemini daire + `star` 13 bold tür rengi; metin 15/21 400 ink; saat 12 400 soft.

#### 8.3.10 Seçili günün içeriği

- Liste `gap` 12: önce etkinlik kartları, sonra kayıt katları.
- Etkinlik kartı: `card`, köşe 18, `padding` 14, `gap` 14, Gölge 1; 40'lık `yumusak` kutu (köşe 12) + `calendar` 18 `aink`; "{saat aralığı} · {başlık}" 16/22 700 ink; katılım biliniyorsa altında etiket hapı (`padding` 4/10, 12/16 700): "Katıldı" / "Online" / "Mazeretli" `yumusak` + `aink`, "Katılmadı" `disabled` + soft.
- Boş metinler (15/22 400 soft): kaçırılmış gün "Bu gün kayıt bırakmadın." · gelecek "Bu gün için planlı etkinlik yok." · hiç kayıt yok "Henüz kaydın yok."
- Yükleniyor: ink spinner, `paddingVertical` 24. Hata: StatusMessage "Günlüğün yüklenemedi" / "Bağlantını kontrol edip tekrar dene." / "Tekrar dene".

#### 8.3.11 Yapışkan hafta şeridi

- Takvimin alt kenarı ekranın üstüne 24 pt kala belirir; absolute `top` 6, `left`/`right` 16, `card`, köşe 22, gölge (`#1E2228` %12, r 14, y 6), iç `padding` 8.
- Giriş/çıkış 180 ms (y −12 → 0, opaklık 0 → 1). Arkasında ekranın üstünden şeridin yarısına kadar üç kat açık bulanıklık (her kat yoğunluk 5).
- İçinde aynı gün başlıkları (`marginBottom` 2) ve hücreler; kaydırınca hafta değişir (eşik 56 pt ya da hız 0,45; 150 ms + yay, `pageTurnHaptic`). Güne dokununca ya da hafta değişince sayfa o günün içeriğine kayar (içerik şeridin altında, 104 pt aşağıda başlar). a11y "Hafta", ipucu "Sağa ya da sola kaydırarak haftayı değiştir".

### 8.4 Bildirimler (`/notifications`)

- Zilden açılır. Üst çubuk (7.3): `chevron-left`, "Bildirimler"; sağ taraf boş. Açılınca hepsi okundu sayılır; o anki yeniler bu ziyarette vurgulu kalır.
- İçerik `paddingHorizontal` 16, `paddingTop` 8, `paddingBottom` `insets.bottom + 32`, `gap` 20. Gruplar "Bugün" (24 saat) ve "Daha önce" (`gap` 8): başlık 13/16 700 soft, `paddingHorizontal` 4 (header); kart cam `clear` köşe 24.
- Satır: row, `gap` 12, `padding` 16/14, satırlar arası ince ayraç `rgba(31,19,0,0.08)`, basınca 0,7. 40'lık tür dairesi (türün açık zemini + ikon 20 tür rengi); başlık 15/20 400 ink (2 satır; yeniyse 700 + satır zemini `rgba(255,235,214,0.55)`); gövde 13/18 400 soft (2 satır); isteğe bağlı eylem hapı (`marginTop` 8, `minHeight` 32, `paddingHorizontal` 12, köşe 16, `accent`, 13/16 700 ink + `chevron-right` 14 ink); sağ sütunda saat 12/16 soft, yeniyse altında 8'lik `accent` nokta.
- Talep bildirimi önce Profil'e, sonra talep detayına gider; diğerleri Bildirimler'in üstüne açılır.
- Boş: `bell` 28 soft, "Şimdilik sessiz" 17/22 700 ink, "Bir şey olunca ilk burada göreceksin." 14/20 soft ortalı; `paddingTop` 80, `gap` 8.
- Bildirim izni penceresi: onay penceresi `primary` — "Bildirimleri aç" / "Kayıt bırakmayı unuttuğunda ve talebine yanıt geldiğinde haber verelim." / "Bildirimleri aç" / "Şimdi değil".

### 8.5 Akış (`/(tabs)/live`)

- Başlık "Akış" + HeaderActions (arama yok); başlık alanı `paddingHorizontal` 16, `paddingTop` 16, `paddingBottom` 12. İçerik `paddingHorizontal` 16, `paddingBottom` 104. Aşağı çekince yenilenir.
- **Gün seçici** (`marginBottom` 14, `gap` 8): üç çip "Bugün" · "Dün" · "Tarih seç" (özel günde "19 Ara"; solda `calendar` 14, sağda `chevron-down` 14). Çip: yükseklik 36, `paddingHorizontal` 14, hap, zemin `rgba(255,255,255,0.75)`, 1 kenar `rgba(17,24,39,0.08)`, yazı 14 700 soft, ikonlar soft; seçili zemin ve kenar `ink`, yazı ve ikon `#FFFFFF`. Basınca 0,7. Kaydırılmaz.
- **Tarih sayfası:** alttan kayan pencere (perde `rgba(30,34,40,0.32)`), kenarlardan 12 (altta 22), cam `clear` köşe 28, zemin `rgba(255,255,255,0.78)`, `padding` 20, `gap` 14. Başlık "Gün seç" 20/26 700 ink; sağda ay gezintisi (34'lük `rgba(118,118,128,0.12)` daireler, `chevron-left/right` 18 ink; içinde bulunulan ayda "sonraki" pasif, 0,3), ay adı 15 700 ink (`minWidth` 104). Gün başlıkları 12 700 soft; hücre %14,29 × 46, gün dairesi 40, rakam 15 700 ink: bugün 1,5 `accent` kenar, seçili `ink` + `#FFFFFF` 700, gelecek `rgba(96,105,123,0.35)` ve pasif; paylaşım olan gün altta (`bottom` 5) 5'lik `accent` nokta. Altta "Vazgeç" (`minHeight` 52, köşe 26, `#FFFFFF`, 1,5 `faint` kenar, 16 700 ink).
- **Izgara:** iki sütun (bkz. 4.1), sütunlar arası 10, karolar arası 14. Karo kartsız (`gap` 6): fotoğraf köşe 16 (oran 0,75–1,6, zemin `rgba(118,118,128,0.12)`), altında metin 14/19 700 ink (2 satır), meta satırı (`gap` 6: Avatar 20 · "{Ad} · 14:30" ya da "Sen · 14:30" 12 400 soft · sağda en çok bırakılan emoji + toplam 12 700 soft). Basınca 0,985 + 0,85. 12'şer yüklenir (alta 600 pt kala sıradaki); devamı yüklenirken soft spinner.
- Yükleniyor: soft spinner (`marginTop` 40). Boş, bugün: `camera` ikonu "Bugünün ilk anını sen paylaş" / "Bir fotoğraf ve birkaç kelime yeter." / "Anlık paylaş". Boş, geçmiş gün: `calendar` "{Dün | 19 Ara} · paylaşım yok" / "O gün kimse paylaşmamış. Başka bir güne bakabilirsin." Hata: "Paylaşımlar şu an gelmedi" / "İnternetine bir bakıp tekrar dener misin?" / "Tekrar dene".
- **Paylaşım ayrıntısı** (`pageSheet`, zemin `paper`): üstte 40 × 5 `rule` tutamak (`marginTop` 8); üst satır (`padding` 16/12, `gap` 10) Avatar 36 + ad 16/20 700 ink + "{squad} · 14:30" 13/17 400 soft (kendi paylaşımında yalnız saat) + 36'lık kapat dairesi (`rgba(118,118,128,0.14)`, `close` 18 ink); içerik `paddingHorizontal` 16, `gap` 14, `paddingBottom` `insets.bottom + 24`; fotoğraf köşe 20 (en çok ekranın %60'ı), metin 17/24 400 ink, tepki çipleri 👍 ❤️ 🎉 👏 (`minHeight` 40, `minWidth` 52, hap, `card` + 1 `rule` kenar; kendi tepkin `yumusak` + `accent` kenar; emoji 18, sayı 13/16 700 soft, kendininki `aink`; yorum yok).
- Kendi paylaşımında "Paylaşımı sil" (`trash` 16 + 15 700 `err`, `paddingVertical` 10). Dokununca sayfanın içinde onay kutusu açılır (zemin `#F8E1DC`, köşe 16, `padding` 14, `gap` 12): "Paylaşım Akış'tan ve Topluluk'tan kalkar. Geri alınamaz." 14/20 400 ink; altında iki eşit düğme (44, hap, `gap` 10): "Vazgeç" (`card` + 1 `rule` kenar, 15 700 ink) · "Sil" (`err` zemin, 15 700 `#FFFFFF`; silerken `#FFFFFF` spinner). Toast "Paylaşımın silindi."; hata toast "Silinemedi; tekrar dener misin?".

### 8.6 Anlık paylaş (`/live-share`)

- Üst çubuk (`paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 8, `gap` 12): 44'lük cam `close` 20 ink (a11y "Kapat") · ortada "Anlık paylaş" 17/22 700 ink + "Bir fotoğraf, birkaç kelime" 13/18 400 soft · birincil 44 "Paylaş" (fotoğraf yokken pasif; paylaşırken spinner; hatadan sonra "Tekrar dene").
- İçerik `padding` 16, `gap` 14, `paddingBottom` 40 (klavyede klavye + 16). Yazıya dokununca liste sona kayar.
- **Fotoğraf yok:** kare kutu, köşe 24, 1,5 **kesik** `rgba(17,24,39,0.18)` kenar, zemin `rgba(255,255,255,0.6)`, `padding` 24, `gap` 6, ortalı: 64'lük `yumusak` daire (`marginBottom` 6) + `camera` 28 `accent`, "Fotoğraf çek" 18 700 ink, "Akış’a yalnız o an çekilen fotoğraf girer." 14 400 soft ortalı, `marginTop` 14 ile "Kamerayı aç" düğmesi (44 hap, `paddingHorizontal` 18, zemin `accent`, `gap` 8; `camera` 18 ink + 15 700 ink). Galeriden seçim yoktur. Kamera tam ekran açılır (çek → gözden geçir → kullan); izin yoksa izin bilgisi; kamera açılamazsa toast "Kamera açılmadı, bir daha dener misin?".
- **Fotoğraf var:** köşe 24, oran 0,8–1,25, zemin `rgba(118,118,128,0.12)`; sağ üstte (12/12) "Değiştir" hapı (34 yükseklik, `paddingHorizontal` 12, `rgba(0,0,0,0.5)`, `close` 14 `#FFFFFF` + 13 700 `#FFFFFF`).
- Yazı kartı: köşe 20, zemin `rgba(255,255,255,0.8)`, 1 px `rgba(17,24,39,0.08)` kenar, `padding` 14; girdi 17/24 400 ink, `minHeight` 72, placeholder `#9AA1AE` "Bu anı birkaç kelimeyle anlat…"; sağda kalan karakter (140) 13 700 soft, 20 ve altında `accent`.
- Hata 14 700 `err`: "Paylaşılamadı. Yazdıkların duruyor; tekrar dene." Başarı toast "Paylaştın! Akış'ta görünüyor." → Akış.

### 8.7 Topluluk (`/(tabs)/feed`)

- Başlık alanı `paddingHorizontal` 16, `paddingTop` 16, `paddingBottom` 12, `gap` 12. Başlık "Topluluk"; sağda (`gap` 10) 44'lük cam arama dairesi (`search` 20 ink; açıkken `close`, a11y "Toplulukta ara" / "Aramayı kapat") + HeaderActions.
- Arama açılınca başlığın altında arama çubuğu sağdan genişleyerek açılır (cam, yükseklik 48, köşe 24, placeholder "Toplulukta ara"). Arama boşken liste hafifçe bulanıklaşır (yoğunluk 5, 280 ms); bulanıklığa dokununca arama kapanır. Kapatınca arama temizlenir. En az 2 karakterde, yazma bittikten 400 ms sonra aranır.
- **Filtre satırı** (`marginBottom` 12): yatay kayan çipler "Tümü" · "Deneyim ve öğrenme" · "Yapılan iş veya faaliyet" · "Etkileşim ve anı"; çip yükseklik 36, `paddingHorizontal` 13, hap, zemin `rgba(255,255,255,0.75)`, 1 kenar `rgba(17,24,39,0.08)`, yazı 14 700 soft; seçili zemin ve kenar `ink`, yazı `#FFFFFF`; basınca 0,7. Çipler arası 6, içerik `paddingLeft` 16, `paddingRight` 8. Satır ekranın sağ kenarından 24 pt önce biter (`paddingRight` 16 + `marginRight` 8); sağ kenarında 28 pt `paper` solma. Seçilen çip görünür olacak şekilde satır kayar.
- **Liste:** yalnız liste görünümü. `paddingHorizontal` 16, kartlar arası 12, `paddingBottom` 104, 20'şer yüklenir. Kart: 7.18 Topluluk kartı. Anlık paylaşımlar da süzgeçsiz ve aramasız listede yer alır ("Akış'tan" rozeti: `yumusak` hap, `padding` 8/4, `camera` 12 bold ink + 12/16 700 ink; tam genişlik fotoğraf köşe 14, oran 0,8–1; dokununca Akış).
- Durumlar: ilk yükleme 3 iskelet · hata `wifi-off` "Paylaşımlar şu an gelmedi" / "İnternetine bir bakıp tekrar dener misin?" / "Tekrar dene" · eski veri + hata → bağlantı bandı (düz cam köşe 18, `wifi-off` 20 soft + 15/19 700 ink "Bağlantı yok. Topluluk en son {saat}'de güncellendi, Aşağı çekip tekrar dene.") · boş filtre "Bu türde henüz paylaşım yok" / "Filtreyi kaldırıp bütün paylaşımlara bakabilirsin." / "Tüm paylaşımları göster" · boş arama "Bunu bulamadık" / "Başka bir kelimeyle dener misin?" · boş "Hikâye burada başlıyor" / "İlk kaydı sen bırak; ortadaki + yeter." · devamı yüklenirken ink spinner · devamı gelmedi "Devamı gelmedi; dokunup tekrar dene."
- Pasif üye: başlık "Divizyon Günlüğü" (altında uzun tarih), StatusMessage "Topluluk, program sürerken açık" / "Kendi kayıtların Bugün'de seni bekliyor." / "Bugün'e git".

### 8.8 Kayıt detayı (`/my-records/[id]`)

- Üst çubuk (`paddingHorizontal` 16, `paddingTop` 4, `paddingBottom` 6): solda 44'lük `clear` cam daire `chevron-left` 20 ink ("Geri") · ortada "{12 Aralık} {Cuma}" 16/21 700 ink (haftanın günü 500 soft) + altında saat 12/16 500 soft (kayıt okunana kadar "Kayıt") · sağda sahibiyse, `entries/update` izni varsa ve üyelik etkinse 44'lük `clear` cam daire `pencil` 18 ink ("Düzenle"), değilse 44 boş.
- İçerik `paddingHorizontal` 16, `paddingTop` 8, `paddingBottom` 32, `gap` 18:
  1. Yayından kaldırıldı kutusu (yalnız sahibine)
  2. **Kâğıt:** düz cam köşe 28, `padding` 18, `gap` 14 —
     - Yazar satırı (`gap` 12): Avatar 44 · ad 16/21 700 ink ("Sen" / ad / "Katılımcı") · squad adı 13/18 600 squad rengi (squad yoksa `accent`) · sağda tür rozeti
     - Meta (`gap` 8, `marginTop` −4): "{n}. gün · {sprint}" 13/18 500 soft + program dışı etiketi
     - Gövde 17/27 400 ink, seçilebilir
     - Kazanım notu: köşe 18, `padding` 14, `gap` 6, deneyim zemini (`#E2F5E8`); başlık satırı (`gap` 8) 24'lük `#FFFFFF` daire + `star` 13 bold deneyim rengi (`#1E7A49`), "Kazanım" 13 700 (harf aralığı 0.2) deneyim rengi; metin 16/23 500 ink, seçilebilir
     - Etiketler
     - Görseller kenardan kenara (`marginHorizontal` −18), aralarında 3, `contain`, kendi oranında (yüklenene kadar 4:3, zemin `disabled`); dokununca tam ekran görüntüleyici. Görseller okunamadıysa "Görseller yüklenemedi. Tekrar dene." 14/20 600 `err` (`minHeight` 44, dokununca yeniden okur).
     - Alt bölüm (`paddingTop` 12, üstte hairline `rgba(33,33,33,0.1)` ayraç, `gap` 10): tepki çipleri + "N kişi tepki bıraktı" (13/18 600 `aink`, tepki bırakanlar listesini açar) + "Düzenlendi · {6 Ara 2026, 14:05}" (`gap` 6; `pencil` 13 soft + 12 500 soft)
  3. Yorumlar (`gap` 14, `marginTop` 6): "Yorumlar" 18/24 700 ink + yorum varsa sayı hapı (`minWidth` 24, yükseklik 22, köşe 11, `yumusak`, 12 700 `aink`); boşken 36'lık `yumusak` daire + `chat` 18 `aink` ve "Henüz yorum yok. İlk yorumu sen yaz." 14/20 500 soft.
- Altta yorum yazma çubuğu.
- Durumlar: yükleniyor varsayılan (renksiz) `ActivityIndicator` · "Bu kayıt bulunamadı." 15 500 ink · "Kayıt yüklenemedi." 15 500 ink + "Tekrar dene" (turuncu cam düğme), ortalı, `gap` 12.

### 8.9 Yeni kayıt (`/create-record`)

PDF 11–13: üç tür, tür ilk adım, 30 saniyede biten kısa form, isteğe bağlı kazanım.

**8.9.1 Tür adımı**

- Üst çubuk (`paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 8, `gap` 12): `clear` cam 44 `close` 20 ink ("Kapat") · ortada "{gün ay} {haftanın günü}" 17/22 700 ink (haftanın günü 500 soft) + saat 13/18 500 soft · sağda 44 boş.
- Gövde `paddingHorizontal` 20, `paddingTop` 12, `gap` 6.
- Başlık 28/34 700 (harf aralığı −0.5) ink "Ne kaydetmek istiyorsun?", alt başlık 15/20 500 soft "Türü seç, gerisi birkaç cümle." (`marginBottom` 14).
- Üç seçenek kartı (`gap` 12, `radiogroup`): row, `gap` 14, `minHeight` 96, `padding` 16, köşe 24, zemin `rgba(255,255,255,0.86)`, 2 px kenar (seçili: tür rengi, değil: `rgba(255,255,255,0.9)`), gölge `#1F1A33` .06 · 14 · (0,6). 52'lik tür zemini daire + tür ikonu 22 bold tür rengi; metin bloğu `gap` 4: ad 17/22 700 tür rengi, açıklama 14/19 500 soft; sağda `chevron-right` 18 soft. Basınca ölçek 0,985.
  - Etkileşim ve anı — "Biriyle konuştun, birlikte çalıştın ya da aklında kalan bir an oldu."
  - Deneyim ve öğrenme — "Yeni bir şey denedin, bir şey öğrendin ya da fark ettin."
  - Yapılan iş veya faaliyet — "Üzerinde çalıştığın, bitirdiğin ya da ilerlettiğin bir iş."

**8.9.2 Yazma adımı**

- Üst çubuk: aynı; sağda turuncu cam 44 `check` 20 bold ink "Kaydet" (kaydederken spinner).
- İçerik `paddingHorizontal` 20, `paddingTop` 8, `gap` 14, alt boşluk klavye + 120. Sıra:
  1. Seçili tür (`gap` 8): tür rozeti (hap, `paddingVertical` 6, sol 10, sağ 12, `gap` 5; tür ikonu 13 bold + tür adının tamamı 13 700, tür rengi + tür zemini) + sağda "Değiştir" bağlantısı (14 600 `accent`, `hitSlop` 10); altında tür sorusu 22/28 700 (harf aralığı −0.3) ink: "Bugün kiminle ne paylaştın?" / "Bugün ne denedin, ne öğrendin?" / "Bugün neyi ilerlettin?"
  2. Başlık girdisi: 28/34 700 ink, kutusuz, placeholder "Başlık" (`#B8BDC9`).
  3. Yazı ve görsel blokları: yazı 18/28 400 `#3A3F47` (`minHeight` 28), placeholder `#B8BDC9`; ilk blokta türün ipucu ("Bugün … ile konuştum ve…", "Bugün ilk kez…", "Bugün üzerinde çalıştığım iş…"), sonrakilerde "Yazmaya devam et…". Görsel imlecin olduğu yere girer (8.9.4).
  4. Karakter sayacı: "{n} / 2.000" (Türkçe binlik) 12/16 500 soft. Yazı odakta değilken son yazı bloğunun altında, sağa yaslı, `marginTop` −6; yazarken klavyenin altında kalmasın diye biçim çubuğunun (8.9.4) 8 üstünde, sağa yaslı `clear` cam hapta (köşe 12, `padding` 4/10); sınırda hapta " · sınıra ulaştın" da yazılır. Sınırın %90'ından (1.800) sonra `accent`, 2.000'de 700 `err`. Kaydedilen metin sayılır: yazı blokları kırpılıp aralarına boş satır konarak birleştirilir. Sınır serttir: her yazı bloğunun `maxLength`'i kendi uzunluğu + kalan hak (boş blokta araya girecek boş satırın 2 karakteri düşülür), 2.001. karakter yazılamaz, yapıştırılan metin sığdığı kadar girer. Sınırda fotoğraf satırının altında "Metin en çok 2.000 karakter olabilir; sınıra ulaştın." 13/18 500 `err`. Blok bölünüp boş satır girince sınır aşılırsa uyarı "… {fazla} karakter fazla; kaydetmek için kısalt." olur, hapta " · {fazla} fazla" yazılır ve Kaydet kapanır.
  5. "Fotoğraf çek" satırı: `minHeight` 52, `marginTop` 6, köşe 16, 1,5 kesik `#D3D7DF` kenar, `paddingHorizontal` 12, `gap` 10; 32'lik `disabled` kutu (köşe 10) + `camera` 18 ink; "Fotoğraf çek" 15/20 600 ink (sınırda "Fotoğraf sınırına ulaştın", satır opaklığı .45); sağda "{n}/{en çok}" 13/18 500 soft. En çok 10 görsel.
  6. Kazanım alanı (8.9.3).
  7. İçerik boşken ortada "Örnek içerikle dene" bağlantısı (14/18 600 `aink`, `padding` 8/12).
- Kaydet → taslak silinir → kutlama (8.9.6). Kaydetmeden çıkınca içerik varsa toast "Yazdıklarını sakladık; kaldığın yerden devam edersin." (kişi başına tek taslak).

**8.9.3 Kazanım alanı** (en çok 280 karakter; sayaç 240'tan sonra "{n}/280", 12 500 soft, sağa yaslı)

- Deneyim ve öğrenmede **açık ve vurgulu**: kart `marginTop` 8, köşe 20, deneyim zemini, 1 px kenar deneyim rengi %25 (`#1E7A4940`), `padding` 14, `gap` 6; başlık satırı (`gap` 10) 28'lik `#FFFFFF` daire + `star` 14 bold deneyim rengi, "Bu kayıttan ne kazandın?" 15 700 deneyim rengi + "isteğe bağlı" 12 500 soft; girdi 16/23 400 ink (`minHeight` 46), placeholder `#9AA1AE` "Örneğin: API hatalarını ayıklamayı öğrendim."
- Diğer türlerde kapalı satır: `paddingVertical` 10, `marginTop` 4, `gap` 10; 28'lik deneyim zemini daire + `star` 14 bold, "Kazanım ekle" 15 600 ink + "isteğe bağlı" 12 500 soft; basınca opaklık .6. Dokununca aynı kart, vurgusuz: zemin `rgba(255,255,255,0.7)`, kenar `rgba(17,24,39,0.08)`, ikon dairesi deneyim zemini, başlık 15 700 ink.

**8.9.4 Biçim çubuğu ve görsel**

- Bir yazı bloğu odaktayken yüzen `clear` cam hap: `left`/`right` 12, klavye açıkken klavyenin 8 üstü, kapalıyken `insets.bottom + 12`; köşe 26, `padding` 6, `gap` 2.
- Düğmeler (42 × 40, köşe 20; aktifte ink zemin + `#FFFFFF` glyph; glyph 18/22 600 ink): `camera` 20 (sınırda soft) · ayraç · **B** (700) · *I* (italik) · U (altında 14 × 3 seçili renk çubuğu, renk yoksa `accent`) · S (üstü çizili) · ayraç · `chevron-down` 20 "Klavyeyi kapat". Ayraç 1 × 22, `marginHorizontal` 4, `rgba(30,34,40,0.12)`.
- Alt çizgi rengi paleti (çubuğun üstünde, `gap` 8): `clear` cam köşe 22, `padding` 12/14; 4 sütun (genişlik 168, satır arası 8), 38'lik halka (2 px, seçilide o renk) / 28'lik renk: `#E8368F` Pembe · `accent` Turuncu · `#8A4A2B` Kahverengi · `#212121` Siyah · `#F4A6C1` Açık pembe · `#7E4FC0` Mor · `#2FA35B` Yeşil · `#2F8FE0` Mavi.
- Editördeki görsel: tam genişlik, köşe 14, zemin `disabled`, oran 4:5 ile 1,91:1 arası; sağ üstte (8, 8) 26'lık `rgba(30,34,40,0.45)` daire `close` 13 `#FFFFFF` ("Görsel {n}'i kaldır"); sol altta (8, 8) "Düzenle" hapı (30 yükseklik, köşe 15, `paddingHorizontal` 11, `gap` 5, `rgba(30,34,40,0.45)`, `pencil` 13 `#FFFFFF` + 13/16 600 `#FFFFFF`). Yüklenirken `rgba(30,34,40,0.38)` katman + `#FFFFFF` spinner + "%{yüzde}" 14/18 600 `#FFFFFF`; hata "Yüklenemedi" (kaldırmada "Kaldırılamadı") + "Tekrar dene" hapı (`#FFFFFF` zemin, 14/18 700 ink, `padding` 7/14, köşe 16).

**8.9.5 Görsel düzenle** (fotoğraf eklenince açılır)

- Tam ekran modal, zemin `#F6F4F1`, `paddingTop` `insets.top + 8`, `paddingBottom` `insets.bottom + 12`. Üst çubuk (`paddingHorizontal` 16, `gap` 12): `clear` cam 44 `close` 20 "Vazgeç" · "Görseli düzenle" 17/22 700 ink ortalı · turuncu cam 44 `check` 20 bold ink "Bitti" (işlerken spinner).
- Kırpma çerçevesi: genişlik en çok ekran − 40, köşe 6, zemin `#1E2228`; kırp sekmesinde üçler ızgarası (`rgba(255,255,255,0.55)` hairline); işlerken `rgba(30,34,40,0.3)` katman + `#FFFFFF` spinner. Kırpılacak taşma varsa ipucu 13/18 500 soft "Görseli kaydırarak kadrajı seç" (`gap` 12).
- Kontroller `paddingHorizontal` 16, `gap` 16.
- Kırp satırı (ortalı, `gap` 8): 40'lık döndür dairesi (`rgba(255,255,255,0.85)`, `rotate-left` 18 ink, "Sola döndür") · ayraç (1 × 22, `rgba(33,33,33,0.12)`) · oran çipleri (36 yükseklik, `paddingHorizontal` 13, köşe 18; seçili `yumusak` zemin + `aink` 700, değil 14/18 600 soft): Orijinal · Kare · 4:5 · 16:9.
- Filtre satırı (`gap` 12): 68'lik küçük resimler (köşe 14, 2 px kenar; seçili `accent`), altında 12/16 500 soft (seçili 700 ink): Orijinal · Canlı · Nostalji · Siyah beyaz.
- Altta sekme hapı (ortalı, `padding` 4, köşe 22, `rgba(33,33,33,0.06)`): "Kırp ve döndür" / "Filtre" (36 yükseklik, `paddingHorizontal` 18, köşe 18; seçili `#FFFFFF` zemin + ink, değil 14/18 600 soft). Düzenleme modunda sekme ve filtre yok.
- Hata toast'ları: "Görsel döndürülemedi. Tekrar dene." / "Görsel kırpılamadı. Tekrar dene."

**8.9.6 Kutlama**

- Tam ekran katman (`rgba(255,250,245,0.94)`), ortalı, `gap` 18. 96'lık `accent` daire (gölge `accent` .35 · 20 · (0,10)) içinde `check` 40 bold `#FFFFFF`; altında "Bir adım daha attın." 22 700 ink (PDF).
- `successHaptic`; daire `spring` (friction 5, tension 90) ile ölçek 0,4 → 1 ve opaklık 0 → 1, yazı ilerlemenin %60'ından sonra belirir; 1300 ms sonra kapanır ve editör geri gider. Hareketi azalt: animasyonsuz, süre aynı.

**8.9.7 Durumlar**

- İzin kontrol ediliyor: "Yeni kayıt" üst çubuğu (`close` "Kapat") + ink spinner. Pasif üye: düz cam bilgi kutusu (köşe 14, `padding` 14, 14/20 500 ink) "Programdan ayrıldığın için yeni kayıt bırakamazsın. Eski kayıtların Günlük’te duruyor." + "Günlük’e dön". Hata: aynı kutu "İzin kontrolü yapılamadı. Bağlantını kontrol edip tekrar dene." + "Tekrar dene". Taslak okunurken ink spinner. Direktörlük: 8.2.3.
- Kamera hatası toast "Kamera açılamadı. Tekrar dener misin?"

### 8.10 Kaydı düzenle (`/my-records/edit/[id]`)

- Yeni kayıtla aynı editör; farkları: tür adımı yok, üst çubuk saati "14:30 · Düzenleniyor", başlık girdisi ve kazanım alanı yok, örnek içerik bağlantısı yok, görsel filtresi yok, karakter sayacı ve 2.000 sınırı uyarısı yeni kayıttakiyle aynı (8.9.2 madde 4); görsel sınırına uymayan görselin uyarısı da aynı biçimde (13/18 500 `err`).
- Tür rozeti yerine yatay kaydırılan tür çipleri (`marginHorizontal` −20, `paddingHorizontal` 20, `gap` 8): 36 yükseklik, sol 5 / sağ 13, köşe 18, 1 px `rgba(33,33,33,0.08)` kenar, `rgba(255,255,255,0.7)` zemin, `gap` 7; 26'lık ikon dairesi (tür zemini; seçilide `#FFFFFF`) + tür ikonu 12 bold; tür adı 14 600 ink. Seçili: tür zemini + tür rengi kenar, ad 700 tür rengi. Seçili çipe yeniden basınca seçim kalkar; türsüz kaydette "Tür seç" (13/18 600 `err`).
- Kaydet pasif: metin boş, 2000'i aşıyor ya da görsel yükleniyor. Başarı toast "Kaydedildi" → geri.
- Hata (kutusuz, içeriğin başında, 14/20 500 `err`): "İnternet gitti ama yazdıkların duruyor. Bağlantı gelince tekrar dene." / "Kayıt kaydedilemedi. Yazdığın metin silinmedi; biraz sonra tekrar dene." — sağ üstte `check` yerine turuncu "Tekrar dene" düğmesi.
- Durumlar ("Kaydı düzenle" üst çubuğu, `close` "Kapat"; ortalı, `padding` 24, `gap` 16): yükleniyor ink spinner · düz cam kutu (köşe 14, `padding` 14) içinde "Kayıt yüklenemedi. Bağlantını kontrol edip tekrar dene." 15/22 500 ink ortalı + "Tekrar dene" · "Bu kaydı yalnızca sahibi düzenleyebilir." 15/22 500 ink + `clear` "Geri dön".

### 8.11 Profil (`/(tabs)/profile`)

- Üst sağdaki avatardan açılır ("Profil"); alt barda yoktur. ScrollView `paddingHorizontal` 16, `paddingTop` `insets.top + 8`, `paddingBottom` 104, `gap` 16; kaydırma iki noktaya oturur (en üst ve kart katlanmış: kart yüksekliği − 56 − 12).
- Sıra:
  1. **Profil kartı** — `clear` cam köşe 28, `padding` 8, `paddingBottom` 10:
     - Kapak: üstten 95 pt, squad açık tonu (düz renk; squad yoksa `yumusak`).
     - Kapak satırı (`padding` 6, iki uçta): solda seri rozeti, sağda 44'lük `clear` cam Ayarlar dairesi (`settings` 20 ink).
     - **Seri rozeti:** `clear` cam hap, yükseklik 44, köşe 22, sol 10 / sağ 14; ateş ikonu 22 + gün sayısı 17 700 ink (`gap` 4). Bugün kayıt varsa ateş canlı (`#FF7A1A` / `#FFB23F` / `#FFE27A`), yoksa soluk (`#F2A15E` / `#F7C38A` / `#FFE27A`, opaklık .55). Ekran okuyucu: "Seri yok. Bugün kayıt bırakırsan başlar." / "{n} gün üst üste kayıt" (+ ". Bugün kayıt bırakırsan seri sürer."). Dokununca Lider tablosu "En uzun seri" ölçütüyle açılır (8.11.1).
     - Kimlik (ortalı, `gap` 4, `marginTop` −30, `paddingHorizontal` 12, `paddingBottom` 14): 122'lik ilerleme halkası (`marginBottom` 8; alt daire `#FFFFFF` + 4 pt `rgba(33,33,33,0.07)` iz, ilerleme 4 pt squad rengi, uçları yuvarlak, kayıtlı gün / program günü) içinde Avatar 104 (etkin üyede sağ altta 26'lık `card` daire, 1 px `faint` kenar + `camera` 14 ink, "Profil resmini değiştir"); ad 26/32 700 (harf aralığı −0.4) ink, en çok 2 satır; "{Squad}  ·  {Rol}" 14/20 400 soft (squad adı 600 squad rengi); "Mentor: {ad}  ·  {Program}" 14/20 400 soft, en çok 2 satır.
     - Sayı kutusu: köşe 22, zemin `rgba(255,255,255,0.78)`, 1 px `rgba(255,255,255,0.95)` kenar, `paddingVertical` 14; üç sütun "Kayıt" · "Program günü" (x/y) · "Talep", değer 20/25 700 ink, etiket 12/16 500 soft (`gap` 2); ayraç 1 × 30 `rgba(33,33,33,0.08)`. Değer yokken "–".
  2. Etkinlik katılımı (etkinlik varsa; `gap` 10): iki düz cam kutu (köşe 22, `paddingVertical` 14, `paddingHorizontal` 16, `gap` 4), etiket 12/16 500 soft üstte, değer 20/25 700 ink: "Etkinliğe katıldın" x/y · "Bu sprint" x/y (sprintte etkinlik yoksa ikinci kutu yok).
  3. **Katılım grafiği** — düz cam köşe 28, `padding` 18, `gap` 14: "Katılım" 17/22 700 ink + "Kayıt bıraktığın her gün bir nokta" 13/18 400 soft; sağda lejant (`gap` 5; 7'lik nokta squad rengi "Kayıt" · `rgba(33,33,33,0.13)` "Boş", 11 500 soft). Son 6 ay; her ay 5 × 7 nokta ızgarası (nokta 6, adım 8; gün 1 sol altta; boş gün `rgba(33,33,33,0.13)`, bu ayın gelecek günleri `rgba(33,33,33,0.05)`), ızgara `padding` 5, köşe 12, içinde bulunulan ay squad açık tonu zeminde; ay kısaltması ("Oca"…"Ara") 11/14 500 soft (içinde bulunulan 600 ink).
  4. Link kartları — düz cam köşe 28, `padding` 18, `gap` 14; 52'lik ikon kutusu (köşe 16); başlık 17/22 700 ink, alt satır 13/18 400 soft; sağda `chevron-right` 20 soft:
     - "Talep ve Geri Bildirimler" → `/requests`: kutu squad açık tonu + `chat` 22 bold squad rengi; alt satır "{n} talep sonuç bekliyor" / "Bekleyen talep yok" (okunamazsa "Taleplerin"); açık talep varsa sayı hapı (`minWidth` 26, 26 yükseklik, köşe 13, `accent`, 13 700 ink).
     - "Kazanımlar" (+ "  {n}" 15 600 soft) → `/gains`: kutu deneyim zemini + `star` 22 bold deneyim rengi; alt satır son kazanım “…” (yoksa "Henüz kazanım yok"; yüklenirken "Kayıtlarından öğrendiklerin").
     - "Kazanım özeti" → `/period-summary`: kutu squad açık tonu + `star` 24 bold squad rengi; üstte dönem adı büyük harfle 11 600 (harf aralığı 0.6) soft (okunamazsa "BU DÖNEM"); alt satır "{n} kayıttan öğrendiklerin ve öne çıkanların" (okunamazsa "Bu dönem neler kazandığına bak"), en çok 2 satır.
- Kaydırınca üstte 56'lık `clear` cam bar belirir (köşe 28, `left`/`right` 16, `paddingLeft` 9, `paddingRight` 8, `gap` 10): Avatar 38, ad 15/19 700 ink, squad adı 12/16 600 squad rengi, seri rozeti, Ayarlar dairesi 40 (`settings` 18).
- **Ayarlar sayfası:** alttan açılan modal, arkası `BlurView` (18, koyu); panel `#F4F5F8`, üst köşeler 28, `paddingHorizontal` 16, `paddingTop` 10, `gap` 10; tutamak 38 × 5 `rgba(33,33,33,0.18)`. Başlık "Ayarlar" 22/28 700 ink, bölüm "HESAP" 12 700 (harf aralığı 0.4) soft; gruplar `card` köşe 18; satır `minHeight` 56, `paddingHorizontal` 14, `gap` 12, 32'lik `disabled` ikon kutusu (köşe 10): "E-posta" 15 600 ink (`profile` 17 soft, değer 13 400 soft) · ayrı grupta "Çıkış yap" 15 600 `err` (`logout` 17 `err`, `hataZemin` kutu; basınca `#F6F7FA`) → onay "Çıkış yapılsın mı?" / "Tekrar girmek için e-postana yeni bir kod gelecek. Kayıtların silinmez." / "Çıkış yap" / "Vazgeç".
- **Profil resmi:** `rgba(30,34,40,0.35)` perde üstünde alttan `clear` cam menü (köşe 28, `padding` 8; satır `minHeight` 56, `gap` 14, ikon 22 + 17 600): "Kamera" · "Galeri" · resim varsa "Resmi kaldır" (`trash`, `err`) → onay "Profil resmini kaldır" / "Resmin silinir, adının baş harfleri görünür." / "Resmi kaldır". Ayarlama ekranı "Profil resmini ayarla" 22/28 700, ipucu "Resmi kaydır, iki parmakla yakınlaştır." 15/20 400 soft, daire çerçeve (ekran − 64, en çok 320; `card` zemin, 3 px `card` kenar), kaydederken "Yükleniyor {yüzde}", alt satırda `clear` "Vazgeç" + turuncu "Kaydet". Toast "Profil resmi kaydedildi" / "Profil resmi kaldırıldı".

**8.11.1 Lider tablosu** (`/leaderboard`)

- Profil'deki seri rozetinden açılır (`?metric=streak`; parametresiz "En çok kayıt"). ScrollView `paddingHorizontal` 16, `paddingTop` 8, `paddingBottom` `insets.bottom + 24`, `gap` 16.
- Üst çubuk: `clear` cam 44 `chevron-left` 20 "Geri" · "Lider tablosu" 18/23 700 ink + "{Ay} {Yıl}" 12/16 500 soft · 44 boş.
- Ölçüt segmenti: `padding` 4, köşe 22, `rgba(237,239,244,0.9)`; iki eşit düğme (38 yükseklik, köşe 18) "En çok kayıt" · "En uzun seri", 14 500 soft; seçili `#FFFFFF` zemin + gölge `#1E2228` .1 · 6 · (0,2), 600 ink.
- "Sen {n}. sıradasın · {değer} {kayıt|gün}" 13 500 soft, ortalı (`marginTop` −4).
- Kürsü (`gap` 8, `marginTop` 4, alta yaslı; soldan 2 · 1 · 3): sütun `gap` 6; birincinin üstünde `star` 22 bold `accent`; avatar halkası (`padding` 2, 2 px squad rengi kenar, `#FFFFFF`), Avatar 72 (birinci) / 58; ad 14 600 ink (kişinin kendisi "Sen", `accent`); değer hapı (26 yükseklik, `paddingHorizontal` 10, köşe 13, `rgba(255,255,255,0.85)`, 1 px `rgba(33,33,33,0.06)`, `gap` 3, `marginBottom` 4; seride ateş 14) "{n} {birim}" 12 600 ink; blok cam köşe 18, yükseklik 118 / 88 / 66 (birinci turuncu cam, diğerleri `clear`), sıra numarası 34 700 `rgba(33,33,33,0.25)` (birincide 44 `rgba(255,255,255,0.9)`).
- Diğerleri: düz cam köşe 28, `padding` 6; satır `padding` 10, köşe 20, `gap` 12, aralarda hairline `rgba(33,33,33,0.08)`; kişinin kendi satırı `yumusak` zemin. Sıra 22 genişlik 15 700 soft · Avatar 40 · ad 15/20 600 ink ("Sen" `accent`) + squad adı 12/16 500 squad rengi · sağda (seride ateş 15) değer 17 700 ink + birim 12 500 soft.
- En altta "Örnek sıralama: gerçek veriler bağlanınca güncellenecek." 12 400 soft, ortalı.

### 8.12 Kazanımlar (`/gains`)

- Profil ve Bugün › "Tümü"den açılır. Üst çubuk (`paddingHorizontal` 16, `paddingTop`/`paddingBottom` 8, `gap` 12): `clear` cam 44 `chevron-left` 20 "Geri" · "Kazanımlar" 17/22 700 ink + dönem başlığı 13/18 500 soft ("Programın tamamı" ya da "{Sprint} · {aralık}") · 44 boş.
- İçerik `paddingHorizontal` 16, `paddingTop` 4, `paddingBottom` 40, `gap` 16; aşağı çekince yenilenir.
- Dönem çipleri (yatay, `gap` 8): 36 yükseklik, `paddingHorizontal` 15, köşe 18, 1 px `rgba(33,33,33,0.08)` kenar, `rgba(255,255,255,0.7)` zemin, 14/18 600 soft; seçili squad açık tonu zemin + squad rengi kenar, 700 ink: "Tümü" · "Bu sprint" · sprint adları.
- "{n} kazanım" 13 600 soft (`marginBottom` −6).
- Gün grupları (`gap` 8): başlık "Bugün" / tarih 15/20 700 ink; düz cam köşe 22, `paddingHorizontal` 14; satır `paddingVertical` 14, `gap` 12, hairline `rgba(33,33,33,0.12)` ayraç; 32'lik tür zemini daire (üste yaslı) + `star` 15 bold tür rengi; metin 15/21 500 ink, meta 12/16 400 soft "{tür adı} · 14:30"; kayda bağlıysa `chevron-right` 18 soft → kayıt detayı.
- En altta özet bağlantısı: düz cam köşe 22, `padding` 16, `gap` 12; 44'lük ikon kutusu (köşe 14, squad açık tonu, `journal` 20 squad rengi), "Kişisel Gelişim ve Kazanım Özeti" 15/20 700 ink + "Dönemin kayıtları, türleri ve program günü sayacı" 13/18 400 soft; `chevron-right` 18 soft.
- Boş: düz cam köşe 28 (ortalı, `gap` 8, `paddingVertical` 28, `paddingHorizontal` 20), 52'lik deneyim zemini daire + `star` 24 bold; "Kazanımların burada birikecek" (dönemde: "Bu dönemde kazanım yok") 17/22 700 ink / "Kaydına “Bu kayıttan ne kazandın?” satırını ekledikçe burada toplanır." 14/20 400 soft. Yükleniyor: ink spinner (`marginTop` 32). Hata: "Kazanımların şu an gelmedi" / "Birazdan bir daha dener misin?" + "Tekrar dene".

### 8.13 Kazanım özeti (`/period-summary`)

- Üst çubuk (8.12 ile aynı ölçüler): "Kazanım özeti" + dönem başlığı ("Programın tamamı"; özet her zaman programın tamamını gösterir); boşken sağda turuncu cam 44 `journal` 20 ink "Günlük'e git".
- İçerik `paddingHorizontal` 16, `paddingTop` 4, `paddingBottom` 40, `gap` 16; aşağı çekince yenilenir.
- Tür çipleri (8.12 dönem çipleriyle aynı; seçili squad açık tonu + squad rengi kenar, 700 ink): "Tümü" · "Etkileşim ve anı" · "Deneyim ve öğrenme" · "Yapılan iş veya faaliyet". Altında kayıt kartları (7.18 Kayıt kartı, tarihli), yeniden eskiye, `gap` 12, `marginTop` 4.
- Filtre boş: "Bu türde henüz kaydın yok." 14/20 500 soft, ortalı (`marginTop` 16). Boş: düz cam köşe 28 (`padding` 22, `gap` 10, ortalı), 52'lik ikon kutusu (köşe 18, squad açık tonu, `journal` 24 squad rengi), "Programda henüz kaydın yok." 17/22 700 ink + "Kayıt bıraktıkça burada türlere göre ve öne çıkardıklarınla görünecek." 14/21 400 soft. Yükleniyor: ink spinner (`marginTop` 32). Hata: "Kazanım özetin yüklenemedi" / "Bağlantını kontrol edip tekrar dene." + "Tekrar dene".

### 8.14 Talep ve Geri Bildirimler (`/requests`)

- Profil'deki link kartından açılır (PDF 20). Üst çubuk (`paddingHorizontal` 16, `paddingTop` 4): solda 44'lük cam `chevron-left` 20 "Profil'e dön" · sağda birincil **48** "Yeni talep" (`plus` 16 bold, ink).
- Üst alan (`paddingHorizontal` 16, `paddingTop` 12, `gap` 14):
  - Başlık "Talepler" 34/40 700, `letterSpacing` -0.6, ink + alt satır 13/18 500 soft "{n} talep yanıt bekliyor" / "Bekleyen talep yok". Süzgeç varken alt satır "Yalnız benimkiler · {tür}" 13/18 600 `aink` + `close` 12 bold `aink` (`gap` 5); dokununca süzgeç kalkar.
  - Sağda üç 48'lik yuvarlak cam düğme (`gap` 10, ikon 20 ink): arama (`search`, açıkken `close`) · yalnız benim (`profile`) · tür filtresi (`filter`, GlassMenu round; seçenekler okunamazsa görünmez).
  - Aktif filtre: "yalnız benim" seçiliyken düğme amber (`orange` cam), ikon ink. Tür seçiliyken tür düğmesinin sağ üstünde (8/8) 10'luk `accent` nokta, 1,5 `#FFFFFF` kenar.
  - Tür menüsü: başlık "Tür"; ilk seçenek "Tüm türler" (`filter` 16 bold soft, zemin `disabled`), sonra her tür kendi renginde `requests` 16 bold + tür zemini.
- Arama çubuğu (aramaya dokununca sağdan açılır; "Hareketi azalt"ta anında): 48 yükseklik, köşe 24, placeholder "Başlık, açıklama ya da numara" (soft).
- Durum sekmeleri: kutu `padding` 4, köşe 16, zemin `rgba(237,239,244,0.9)`, `gap` 2. Sekme `minHeight` 40, köşe 12, `gap` 5: "Tümü" · "Açık" · "Süreçte" · "Çözüldü" 14 600 soft + sayı 12 600 `#9AA0AC`. Seçili sekme `card` zemin, gölge `#1E2228` %10 / 6 / y 2; yazı 700 ink, sayı `accent`.
- **Liste** (`paddingHorizontal` 16, `paddingTop` 2, `paddingBottom` 104): gün başlıkları "BUGÜN" · "DÜN" · "BU HAFTA" · "DAHA ÖNCE" (13/18 700, `letterSpacing` 0.4, soft, `marginTop` 14, `marginBottom` 8, sol 4). Bir günün satırları tek `card` kart gibi durur (ilk satır üst köşeler 20 + `paddingTop` 4, son satır alt köşeler 20 + `paddingBottom` 4; gölge yok).
  - Satır: `gap` 12, sol 14; 42'lik tür dairesi (tür zemini + `requests` 19 bold tür rengi); kendi talebinde dairenin sağ üstünde 12'lik `accent` nokta (2 px `card` kenar). Gövde `paddingVertical` 13, sağ 14, `gap` 5; son satır dışında altında hairline `rgba(33,33,33,0.12)` ayraç.
  - Üst sıra: başlık 16/21 700 ink (1 satır) + zaman 12 500 soft ("şimdi", "25 dk", "3 sa"; dün "14:20"; daha eski "14.12").
  - Alt sıra: 13/18 soft "Sen · {tür} · {üstlenen}" ("Sen · " 600 `aink`; açık ve üstlenensiz talepte "Sorumlu bekleniyor"; birden çok üstlenende "{ad} +N") + durum hapı (yükseklik 22, köşe 11, `paddingHorizontal` 8, `gap` 5; 6'lık nokta + 11 700 yazı, durum renginde).
  - Basınca zemin `#F6F7FA`.
- Rozet renkleri (`request-badge-colors`), zemin / yazı:
  - Tür: Teknik destek ve Ekipman desteği `#E7EEFB` / `#2F57A8` · Proje önerisi `#EFEAFE` / `#5B3FB8` · Program ve mentorluk `#E0F4F1` / `#11695E` · Mekân ve operasyon `#F7EAE3` / `#8A4A2B` · diğer `#EDEFF4` / `#4A5262`.
  - Durum: Açık `#E7EEFB` / `#2F57A8` · Üstlenildi ve Yanıtlandı `#FDEBCB` / `#8A5300` · Çözüldü (kapandı) `#E3F6F0` / `#1F7A5E` · İptal edildi `#EDEFF4` / `#4A5262`. Kapanmış talep "Çözüldü" adıyla görünür.
- Boş: "Henüz talep yok" / "Bir önerin ya da destek ihtiyacın olduğunda buradan talep oluşturabilirsin." / birincil 48 "Talep oluştur" (`plus` 20). Filtre boş: "Bu filtreye uyan talep yok" / "Filtreyi kaldırıp bütün taleplere dönebilirsin." Arama boş: "Aramana uyan talep yok" / "Başka bir sözcükle aramayı dene." Başlık 18/24 700 ink, metin 15/22 soft, ortalı.
- Hata: "Talepler yüklenemedi" / "Bağlantını kontrol edip tekrar dene." / cam 48 "Tekrar dene". Arama yoksa: "Arama şu an kullanılamıyor" / "Filtreler çalışıyor. Aramayı temizleyip listeye dönebilirsin." / "Aramayı temizle". Sonraki sayfa: "Devamı yüklenemedi." + "Tekrar dene".

### 8.15 Yeni talep (`/requests/new`)

- 21 Aralık: **iki adım**, önce tür, sonra başlık ve açıklama (`REQUEST_TYPE_STEP`). "Kim görebilir" ve ek alanı yok (`SIMPLE_REQUEST_FORM`); alıcı panelden seçilir. Tür ve alt tür listesi tablodan okunur.
- Üst çubuk (`paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 8, `gap` 12): 44'lük cam `close` 20 "Kapat" · ortada "Yeni talep" 17/22 700 · birincil 44 "Gönder" (`send` 18 bold ink; gönderirken spinner; hatadan sonra "Tekrar dene"). Tür adımında "Gönder" yoktur, yerinde 44'lük boş `View`.
- İçerik `paddingHorizontal` 16, `paddingTop` 8, `gap` 22, alt `insets.bottom + 32`.
- **1. adım, tür:**
  - Giriş (`gap` 4, yan 4, `marginTop` 4): "Ne hakkında?" 28/34 700, `letterSpacing` -0.4 + "Türü seç; talebin doğru ekibe gider." 15/21 soft.
  - Liste (`radiogroup`): `card`, köşe 20, `overflow: hidden`. Satır row, `gap` 12, sol 14; basınca zemin `#F6F7FA`. 42'lik daire (tür zemini) içinde `requests` 19 bold tür rengi. Gövde `paddingVertical` 14, sağ 14, `gap` 8, son satır dışında altta hairline `rgba(33,33,33,0.12)`. Ad 16/21 700 ink + açıklama 13/18 soft (en çok 2 satır) · sağda `chevron-right` 18 `#B4B9C3`.
  - Açıklamalar: Teknik destek "Bilgisayar, hesap, bağlantı ya da yazılım sorunu" · Ekipman desteği "Ekran, kablo, cihaz gibi bir ekipman ihtiyacı" · Proje önerisi "Programa yeni bir fikir ya da proje öner" · Program ve mentorluk "Mentor görüşmesi, program akışı, eğitimler" · Mekân ve operasyon "Ofis, oda, mutfak ve günlük işleyiş" · Diğer "Başka bir konuda yardım ya da öneri". Eşleşmeyen türde açıklama yok.
  - Satıra basınca form açılır.
- **2. adım, form:**
  - Tür bandı: yükseklik 48, köşe 24, sol 8, sağ 14, `gap` 10, zemin tür zemini. 32'lik `card` daire içinde `requests` 16 bold tür rengi · tür adı 15 700 tür rengi · "Değiştir" 14 600 altı çizili tür rengi (a11y "Türü değiştir"; 1. adıma döner, yazılanlar silinmez).
  - Alt tür (türün alt türü varsa): "ALT TÜR · İSTEĞE BAĞLI" bölüm etiketi + çipler (`gap` 8, sarar): yükseklik 36, `paddingHorizontal` 14, köşe 18, 1 px `rgba(33,33,33,0.1)`, `card`; yazı 14 600 ink. Seçili: zemin ve kenar tür rengi, yazı `card` 700. Tekrar basınca seçim kalkar.
  - "TALEBİN" (13/18 700, `letterSpacing` 0.4, soft, sol 4) + gruplu alan: `card`, köşe 20, 1 px şeffaf kenar (hatada `err`).
    - "Başlık" satırı (`minHeight` 54, `paddingHorizontal` 16, altında hairline `rgba(33,33,33,0.12)`): 17 700 ink, en çok 120; sağda kalan karakter 12 500 `#A9AFBA`.
    - Açıklama: "Ne oldu, ne denedin? Ayrıntı ne kadar çoksa o kadar hızlı çözülür." 16/23, `padding` 16/14, `minHeight` 150, en çok 3000.
    - Placeholder rengi `#A9AFBA`.
  - Alan hatası 13/18 600 `err` (sol 4): "Başlık ve açıklama zorunlu" / "Başlık zorunlu" / "Açıklama zorunlu".
  - Proje önerisinde dört alan daha (`GlassField`, çok satırlı, `minHeight` 96, en çok 500, ipucu "N / 500"; boşsa "Zorunlu alan").
- Üstte hata kutusu (köşe 14, `padding` 12, zemin `hataZemin`, yazı 14/20 600 `err`): "Başlık boş. Talebi göndermek için bir başlık yaz." · "Talep gönderilmedi. Doldurman gerekenler: Başlık, Açıklama." · "Bağlantı yok, bağlantı gelince gönderebilirsin." · "Talep gönderilemedi. Yazdıkların ve eklerin silinmedi; biraz sonra tekrar dene."
- Başarı: toast "Talebin gönderildi · {takip no}" (4 sn) → talep detayı → bildirim izni.
- Tür listesi okunamazsa: "Talep türleri yüklenemedi" / "Bağlantını kontrol edip tekrar dene." / cam 48 "Tekrar dene".
- **Düzenleme** (`/requests/edit/[id]`): aynı form; solda `close` ("Vazgeç"), başlık "Talebi düzenle", sağda "Kaydet" (`check`; değişiklik yoksa pasif). Giriş metni yok. Mevcut ekler listelenir, "Kaldır" ile çıkarılabilir.
  - Düzenlenemiyorsa: "Bu talep düzenlenemez" / "Talebi yalnızca sahibi, talebe ilk yanıt gelene kadar düzenleyebilir." / "Geri dön".
  - Uyarılar: "Talep artık düzenlenemez" / "Talebe yanıt gelmiş ya da talep kapanmış. Değişikliklerin kaydedilmedi." · "Kaydedilemedi" / "Bağlantını kontrol edip tekrar dene. Yazdıkların formda duruyor."

### 8.16 Talep detayı (`/requests/[id]`)

- Üst çubuk (`paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 12, `minHeight` 68): 44'lük cam `chevron-left` "Talepler" · ortada (iki yandan 76 boşluk) "Talep" 18/24 700 + alt satır "#TLP-00101" 13/18 soft · sahibiyse ve en az bir işlem varsa 48'lik cam menü (`dots` 22; "Düzenle" `pencil`, "İptal et" `close` `err`; işlem sürerken spinner).
- 21 Aralık: talepte **sohbet yok**; Detay / Sohbet sekmeleri ve mesaj yazma çubuğu kalktı. Ekran yalnız detaydır.
- **İçerik** (`padding` 16, `gap` 12, alt `insets.bottom + 32`):
  1. Talep kartı — düz cam köşe 28, `padding` 18, `gap` 10: 32'lik tür dairesi (`requests` 17 bold) + tür adı 14/18 600 soft + durum hapı (hap, `padding` 6/14, 13/16 700); başlık 24/30 700, `letterSpacing` -0.3; açıklama 16/24 ink.
  2. Durum adımları — düz cam köşe 22, `padding` 14/8: "Açıldı" · "Süreçte" (mevcutsa durum adı) · "Çözüldü". Çizgi 3 (tamamlanan durum rengi, kalan `rgba(33,33,33,0.1)`). Nokta 16, 2 px `rgba(33,33,33,0.15)` kenar, `#FFFFFF` zemin; tamamlanmış durum renginde dolu + `check` 9 bold `#FFFFFF`; mevcut 20, 4 px durum zemini halka. Yazı 13/17 600 ink; mevcut 700 durum renginde; gelecek 500 soft.
     - İptalse yerine düz cam köşe 22, `padding` 14: `close` 16 + "Bu talep iptal edildi." 14/18 600 soft.
  3. Bilgi kartı — düz cam köşe 28, `padding` 18; iki sütun, `rowGap` 14.
     - "Talep sahibi" (yalnız sahibine, "Sen") · "Açılma" · "Kim görebilir" · "Alt tür" (varsa): etiket 13/18 500 soft + değer 15/21 600 ink.
     - "Atanan grup" · "Üstlenenler": etiket 14/20 soft + değer 16/22 700 ink; boşken "Atama bekliyor" / "Henüz üstlenen yok" 14/20 soft. Hata: "Atama bilgisi yüklenemedi." + "Tekrar dene".
  4. Ekler (varsa) — `card` zemin, köşe 22, `padding` 16, `gap` 10; başlık "Ekler" 14/20 soft. Görseller 56'lık kare (köşe 16, zemin `disabled`); dosyalar satır (`minHeight` 56, köşe 16, 1 px `rule`, `card`; ad 15/22 600, boyut 13 soft). Hata: "Ekler yüklenemedi." + "Tekrar dene".
  5. Proje önerisi alanları (yalnız proje önerisinde) — `card`, köşe 18, `padding` 16, `gap` 12, gölge `#1E2228` %7 / 17 / y 5; başlık "Proje önerisi" 15/22 700; alan adı 14/20 600 soft, değer 15/22.
  6. **Durum kutusu** — köşe 22, 1,5 **kesik** `rule` kenar, zemin `rgba(255,255,255,0.6)`, `padding` 16, `gap` 12. Yanıtlandıysa kenar `accent`, zemin `#FFF8EC`. Satır başlığı 15/22 700 ink, ikinci satır 14/20 soft.
     - Çözüm (yanıtlandı/kapandı/iptal): `check` 20 bold + "Çözüm" 17/24 700; her çözüm "**Ad** · rol · tarih" 13/18 soft (ad 600 ink) + gövde 15/22. Hata: "Çözüm yüklenemedi." + "Tekrar dene".
     - Açık: "Talebin alındı." / "Sorumlu ekip en kısa sürede ilgilenecek."
     - Üstlenildi: "{Ad} talebinle ilgileniyor." (ad yoksa "Sorumlu ekip"); ikinci satır yok.
     - Yanıtlandı: "Sorunun çözüldü mü?" + birincil 48 "Evet, çözüldü" (onaysız kapatır) + beyaz düğme "Hayır" (`#FFFFFF`, 1,5 `faint` kenar, köşe 24, `minHeight` 48, 15/20 700). "Hayır" gerekçe açar: "Ne eksik kaldı?", çok satırlı alan (`minHeight` 72) "Kısaca yaz, sorumluya iletilsin", "Gönder" / "Vazgeç"; sürerken "Kaydediliyor…". Altında "{n} gün içinde kendiliğinden kapanacak." (son gün "Bugün kendiliğinden kapanacak." 600 `aink`). 5 gün, İstanbul günüyle.
     - Kapandı: "Talep 13 Aralık'ta kapandı." + 30 gün içinde "Sorun tekrar ederse yeniden açabilirsin." ve "↻ Yeniden aç" (15/20 600 ink, altı çizili); sonra "Sorun devam ediyorsa yeni talep oluşturabilirsin."
     - İptal: "Talep iptal edildi."
     - Sahibi olmayan yalnız tarafsız satırı görür ("Talep alındı.", "{Ad} bu talepte çalışıyor.").
- İptal onayı: "Talep iptal edilsin mi?" / "Sorumlular bu talebe artık bakmaz. Bu işlem geri alınamaz." / "İptal et" / "Vazgeç". Toast "Talebin kapandı." · "Talebin yeniden açıldı, sorumluya iletildi." (üstlenen yoksa "Talebin yeniden açıldı.").
- Talep yoksa ya da yetki yoksa: başlık "Talep detayı"; "Talep açılamadı" / "Bu talep bulunamadı ya da görme yetkin yok."

### 8.17 Stüdyo (`/(tabs)/studio`)

- Başlık "Stüdyo", alt satır "Sprint Odası", sağda HeaderActions. İçerik `paddingHorizontal` 16, `paddingTop` 16, `paddingBottom` 104, `gap` 16.
- Gün çipleri: bugünden 14 gün, `gap` 8. Çip genişliği 58, `paddingVertical` 10, köşe 18, zemin `rgba(255,255,255,0.75)`, 1 px `rgba(17,24,39,0.08)`. Üstte "Bugün" · "Yarın" · "Paz/Pzt/…" 12 600 soft, altta gün numarası 18/22 700 ink. Seçili çip ink zemin, yazı `#FFFFFF`.
- Özet 14 500 soft: "09:00–18:00 · **{n} boş saat**" (vurgu 700 ink; boş yoksa "Boş saat yok").
- Geçen saatler listelenmez; not 13 500 soft "Geçen saatler gösterilmiyor." / "Bugünün saatleri bitti; başka bir gün seç."
- Saat satırı (`gap` 12, satırlar arası 8): solda 44 genişlikte saat 13 600 ink `tabular-nums`; sağda kart `minHeight` 52, köşe 16, 1,5 kenar, `padding` 10/14, `gap` 10, ikon 16 bold + etiket 15/20 700 + isteğe bağlı amaç 12/16 (%85 opaklık).

| Durum | Etiket | İkon | Zemin | Kenar | Yazı / ikon |
|---|---|---|---|---|---|
| Boş | "Boş · Ayır" | `plus` | `#FFFFFF` | `rgba(255,179,71,0.6)` kesik | ink / `accent` |
| Dolu | "Dolu" | `close` | `rgba(118,118,128,0.14)` | şeffaf | soft / soft |
| Senin | "Senin" | `check` | `accent` | `accent` | ink / ink |
| Onay bekliyor | "Onay bekliyor" | `clock` | `yumusak` | `rgba(255,179,71,0.5)` | ink / `accent` |

- Boşa dokun → Rezervasyon isteği. "Senin"/"Onay bekliyor"a dokun → onay "Rezervasyonu iptal et" / "İsteği iptal et" — "{10:00–11:00} · {amaç}. İptal edersen saat yeniden boşalır." / "İptal et" / "Vazgeç". Toast "Rezervasyonun iptal edildi" / "İsteğin iptal edildi"; hata toast "İptal olmadı, bir daha dener misin?".

### 8.18 Rezervasyon isteği (`/studio-booking`)

- Üst çubuk (`paddingHorizontal` 16, `paddingTop` 12, `paddingBottom` 8, `gap` 12): 44'lük cam `close` "Kapat" · ortada "Rezervasyon isteği" 17/22 700 + "Sprint Odası" 13/18 500 soft · sağda 44 boş.
- İçerik `padding` 16, `gap` 18, `paddingBottom` 40:
  1. Seçilen saat — düz cam köşe 24, 1,5 `accent` kenar, `padding` 18, row, `gap` 14; 52'lik `accent` kutu (köşe 16) + `studio` 22 ink; gün 14 600 soft; saat 26/32 700 `tabular-nums`; "Sprint Odası · 1 saat" 13 500 soft.
  2. "NE İÇİN?" (12 600, `letterSpacing` 0.4, soft, sol 4) + alan: düz cam köşe 20, `padding` 14, `minHeight` 110; yazı 16/22; placeholder `#A9AFBA` "Örneğin: squad retrosu, demo provası"; en çok 120; kalan karakter 12 500 soft, 20 ve altında `accent`.
  3. Satır içi bilgi (`clock` 16 soft, 13/19 soft): "İsteğin program ekibinin onayına gider. Onaylanınca planda “Senin” olarak görünür; o zamana kadar iptal edebilirsin."
  4. Hata 14 600 `err`: "İstek gönderilemedi. Yazdığın duruyor; tekrar dene."
  5. Birincil **52** "Onaya gönder" (`send` 18 bold; amaç boşken pasif; hatadan sonra "Tekrar dene"). Bu ekranda ana eylem sayfa altındadır; üst çubuğun sağı boş.
- Başarı toast "İsteğin gitti; onaylanınca haber vereceğiz." → geri. Saat geçersizse StatusMessage "Önce bir saat seç" / "Plandan boş bir saate dokunman yeter." / "Plana dön".

### 8.19 QR okut (`/scan`)

- Bugün ekranındaki etkinlik kartının "QR okut" düğmesinden açılır. Üst çubuk: 44'lük cam `close` "Kapat" · "QR okut" 17/22 700 + etkinlik adı 13/18 500 soft (yoksa "Etkinlik katılımı") · 44 boş.
- İçerik `padding` 16, `gap` 16, `paddingBottom` 40.
- **İzin:** cam köşe 24, `padding` 24, ortalı, `gap` 10: 56'lık `yumusak` daire + `camera` 26 `accent`; "Kamera izni gerekiyor" 20/26 700; "Katılımını kaydetmek için etkinlikteki QR’ı kamerayla okutman yeterli. Fotoğraf çekilmez, hiçbir görüntü kaydedilmez." 15/22 soft; kalıcı reddedildiyse 13/18 500 `accent` "Kamera izni daha önce kapatılmış; Ayarlar’dan açabilirsin."; birincil 52 "Kameraya izin ver" (`camera` 18) / "Ayarları aç" (`settings` 18).
- **Vizör:** tam genişlik kare, köşe 28, zemin `#1F1300`; kenarlardan %16 içeride 34'lük `accent` köşeler (4, köşe 14). Okurken `rgba(31,19,0,0.55)` katman + `#FFFFFF` spinner + "Kontrol ediliyor…" 15 600 `#FFFFFF`.
- İpucu 16/22 600 ortalı "Etkinlik ekranındaki QR’ı çerçevenin içine getir." + satır içi bilgi (`pin` 16 soft, 13/19 soft) "Etkinlik yerinde olduğunu doğrulamak için konumuna okuttuğun anda bir kez bakılır; konumun saklanmaz."
- **Sonuç kartı:** izin kartıyla aynı; 72'lik ton dairesi + ikon 34 bold; birincil 52 + isteğe bağlı ikincil cam 48. Tonlar (ikon / zemin): başarı `#23955A` / `#E2F4EA` · uyarı `accent` / `yumusak` · hata `err` / `#F8E4E6`.

| Sonuç | Ton | İkon | Başlık | Metin | Düğmeler |
|---|---|---|---|---|---|
| Kaydedildi | başarı | check | Katılımın kaydedildi | Hoş geldin! Katılımın kaydedildi, iyi dinlemeler. | Tamam |
| Zaten katıldın | başarı | check | Bu etkinliğe zaten katıldın | Seni zaten kaydetmiştik; bir daha okutmana gerek yok. | Tamam |
| Uzaktasın | uyarı | pin | Etkinlik yerinden uzaktasın | Katılım etkinlik alanında kaydediliyor. Alana gelince bir daha okut. | Yeniden okut / Tamam |
| Kapalı | uyarı | clock | QR okutma şu an kapalı | Bu etkinlikte okutma süresi dışındayız. Bir terslik var gibiyse program ekibine yazabilirsin. | Tamam |
| Tanınmadı | hata | qr | Bu QR tanıdık gelmedi | Etkinlik QR’ı değil ya da yenilenmiş olabilir. Ekrandaki güncel QR’ı okutmayı dene. | Yeniden okut / Tamam |
| Üye değil | hata | people | Katılım kaydedilemedi | O gün için squad üyeliğini göremedik. Program ekibine yazman yeterli. | Tamam |
| Konum izni | uyarı | pin | Konum izni gerekiyor | Orada olduğunu anlamak için konumuna yalnız okuttuğun anda bir kez bakıyoruz. İzni Ayarlar’dan açabilirsin. | Ayarları aç / Tekrar dene |
| Konum yok | uyarı | pin | Konumunu bulamadık | Konum servisleri açık mı? Bir bakıp tekrar dener misin? | Tekrar dene / Tamam |
| Bağlantı | hata | wifi-off | Katılım kaydedilemedi | İnternetine bir bakıp tekrar dener misin? | Tekrar dene / Tamam |

---

## 9. Metin dili

- Kısa, ikinci tekil, samimi: "Kaydın telefonda saklandı", "Bugün neyi ileri taşıdın?" Talep ekranlarında daha sade.
- Suçlamayan: kaçırılan gün "Bu gün kayıt bırakmadın.", ara verince "Kaldığın yerden devam edebilirsin."
- Hata: ne oldu + ne yapacaksın, iç ayrıntı yok. "Yazdıkların silinmedi" güvencesi her yazma ekranında.
- Düğme yazısı fiildir: "Kaydet", "Paylaş", "Onaya gönder", "Tekrar dene".
- Marka adı **Divizyon Günlüğü**; sekmeler **Bugün, Akış, Topluluk, Stüdyo**; "Anlık paylaş" eylemin adıdır.
- Sayılar Türkçe: 2.000 · 11 Aralık · 14:30 · 10:00–11:00 (en dash) · "3 Ara" (kısa ay: Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara).
- Üç nokta tek karakter "…", tırnak “ ”, kesme ’.
- Saat ve gün her zaman Europe/Istanbul.

## 10. Erişilebilirlik

- Renkler §2.6'daki eşleşmelerle kullanılır; yeni bir yazı/zemin eşleşmesi icat edilmez.
- Dokunma alanı en az 44 × 44 (görünen öğe küçükse `hitSlop`).
- Yalnız ikonlu her düğmede `accessibilityLabel`; gerekirse `accessibilityHint` ("Kaydın detayını açar").
- Seçimler `radio`/`tab` + `checked`/`selected`; açılır menü `expanded`.
- Kart tek cümle okunur: "{saat}, {tür} kaydı, 2 görsel".
- Süs öğeleri (lejant, bant, avatar adın yanında) ekran okuyucudan gizlenir.
- Toast ve hata metni `accessibilityLiveRegion="polite"` / `announceForAccessibility`.
- "Hareketi azalt": §6.
- Tema açık tema; koyu tema yok (`theme/lock-light-theme.ts`).

## 11. Yeni ekran kontrol listesi

PR açmadan önce, ekranın her durumunu (dolu, boş, yükleniyor, hata, pasif üye, klavye açık) simülatörde aç, en yakın mevcut ekranla yan yana koy ve şunlara bak:

- [ ] Renkler §2'den: `RENK` tokenları, `KIND_STYLES`, squad paleti ve §2'de yazan sabit değerler. Listede olmayan hex yok.
- [ ] Amber düğme, yazı ve ikon renkleri §2.6 ve §7.6'daki gibi.
- [ ] Ekranda en fazla bir amber birincil eylem.
- [ ] Yazılar §3.2 ölçeğinden; `AppText` kullanılıyor (react-native `Text` değil).
- [ ] Boşluk ve köşeler §4'ten; benzer ekranın değeriyle aynı.
- [ ] Kart yüzeyi ve gölgesi §5'ten; kâğıt kart gölgesi `ui/card-shadow.ts`'ten import.
- [ ] Sekme ekranında §7.1 başlık, yığın ekranında §7.3 üst çubuk; kendi başlık stilini yazmadın.
- [ ] Boş, yükleniyor, hata durumları §7.14–7.15 bileşenleriyle.
- [ ] Dokunma alanı ≥ 44; ikon düğmede etiket.
- [ ] Basma geri bildirimi ve animasyonlar §6'daki gibi; "Hareketi azalt" açıkken animasyon yok.
- [ ] Hiçbir metin kesilmiyor, üst üste binmiyor, harfin kuyruğu alttaki satıra değmiyor; içerik güvenli alanın içinde, alt barın altında kalmıyor.
- [ ] Metinler §9'a uygun; mevcut ekrandaki metin aynen kullanılıyor.

---

## 12. Geliştirici notları

Kodda tasarımla aynı olmayan ve yanlışlıkla kullanılabilecek tanımlar var. Yeni kodda bunlar kullanılmaz:

- **`TUR_RENK`** (`giris/tema.ts`): ekranlarda kullanılmıyor, değerleri ekrandakinden farklı (Yapılan iş orada mavi). Tür rengi her zaman `KIND_STYLES`'tan (`records/EntryKindBadge.tsx`) okunur.
- **`SQUAD_RENK`** (`giris/tema.ts`): ekranlarda kullanılmıyor. Squad rengi `feed/squad-identity.ts`'ten okunur.
- **`TYPE`** (`theme/typography.ts`): hiçbir ekranda kullanılmıyor ve §3.2'deki ölçekle uyuşmuyor. Yazı stilleri §3.2'den alınır.
- **Eski renk adları** (`zemin`, `metin`, `ikincil`, `turuncuKoyu`, `vurgu`…): sistem adlarıyla aynı rengi verir (§2.1). Yeni kodda sistem adları yazılır.
- **`FONT.medium` / `FONT.semibold`**: 400 ve 700'e düşer; yeni kodda `FONT.regular` / `FONT.bold` yazılır.

