# Divizyon Günlük — Design Rules & UI/UX Specification

**Sürüm:** 2.0  
**Belge türü:** Mobil uygulama + Web Admin arayüz ve davranış kuralları  
**Kaynak tasarımlar:** Kullanıcının sağladığı iki referans görsel  
**Amaç:** Bu belgeyi kod tabanında uygulanacak tasarım ve ürün davranışı için Claude'a ver. Görselleri de aynı görevde referans olarak aç.

---

## 1. Referans dosyaları ve öncelik

Aşağıdaki iki görsel bu dokümanın temel görsel referanslarıdır. Dosyalar bu dokümanla aynı klasördedir (`docs/design/`):

1. **Mobil uygulama akışları**: [`mobile-app-reference.jpeg`](mobile-app-reference.jpeg)

   ![Divizyon Günlük — Mobil uygulama akışları](mobile-app-reference.jpeg)

2. **Web Admin paneli**: [`web-admin-reference.jpeg`](web-admin-reference.jpeg)

   ![Divizyon Günlük — Web Admin paneli](web-admin-reference.jpeg)

Görseller 2688 × 1512 çözünürlüktedir. Mobil görsel; Ana Akış, Takvim & Anılar, Kayıt Oluştur, Talep Oluştur ve Profil & Taleplerim ekranlarını gösterir. Web görseli; Genel Dashboard, Kayıtlar & İçerik Yönetimi, Talepler & İş Akışı ve Katılımcı Analizi alanlarını gösterir.

**Uygulama kuralı:** Önce mevcut projeyi, ekranları, route'ları, bileşenleri ve veri modellerini incele. Ardından bu dokümanı ve iki görseli birlikte esas al. Mevcut çalışan işlevleri sebepsiz yere bozma. Tasarımdaki metinlerde görsel üretiminden kaynaklı yazım hataları varsa aşağıdaki doğru ürün terimlerini kullan.

---

## 2. Ürün tanımı ve tasarım yaklaşımı

Divizyon Günlük; günlük tutma, deneyim paylaşımı, ekip/program görünürlüğü ve talep yönetimini bir araya getiren bir platformdur.

- **Mobil uygulama:** Katılımcıların günlük kayıt oluşturduğu, paylaşılan kayıtları gördüğü, takvimi kullandığı ve talepleri takip edip yeni talep açtığı alan.
- **Web Admin:** Program ekibinin kayıtları görüntülediği, yetkileri dahilinde içerikleri yönettiği, talepleri değerlendirdiği, yönlendirdiği ve katılımcıları takip ettiği operasyon paneli.

Tasarım dili:
- Sade, ferah, modern ve kolay taranabilir.
- Beyaz/açık gri çalışma yüzeyleri, koyu metin ve sıcak sarı/turuncu vurgu.
- Kart tabanlı içerik düzeni; ince kenarlıklar, hafif gölgeler ve yuvarlatılmış köşeler.
- Mobilde tek elle kullanıma uygun alt navigasyon ve belirgin birincil eylemler.
- Web'de sabit koyu sol menü ve açık renkli çalışma alanı.
- Gereksiz dekorasyon, aşırı renk ve yoğun görsel efekt kullanma.

---

## 3. Renk sistemi

Referans görsellerde kullanılan ana palet:

| Token | Renk | Kullanım |
|---|---|---|
| Primary | `#FAB758` | Birincil buton, seçili navigasyon, vurgu, grafik |
| Text / Dark | `#212121` | Başlıklar, ana metin, koyu sidebar |
| Canvas | `#EDEFF4` | Sayfa arka planı / çalışma alanı zemini |
| Surface | `#FFFFFF` | Kartlar, paneller, input alanları |
| Text muted | `#6E7175` | İkincil metin, açıklama, tarih |
| Border | `#E2E5EC` | Kart ve input kenarlıkları |
| Primary soft | `#FFF6E6` | Seçili/hover arka planları |

Durum renkleri:
- Yeni / Açık: açık mavi zemin `#E3F2FD`, metin `#1565C0`.
- Süreçte: açık turuncu zemin `#FFF3E0`, metin `#EF6C00`.
- Onay bekliyor: açık mor zemin `#F3E5F5`, metin `#7B1FA2`.
- Tamamlandı / Onaylandı: açık yeşil zemin `#E8F5E9`, metin `#2E7D32`.
- Arşiv: nötr gri zemin; metin muted.

Durum yalnızca renkle anlatılmamalı; her zaman metin etiketi veya erişilebilir açıklama da bulunmalı.

---

## 4. Tipografi, boşluk ve bileşen biçimleri

- Yazı tipi: **Inter**. Projede yoksa mevcut sistem fontunu bozmadan Inter eklenebilir.
- H1: 22 px / 700 / 28 px satır yüksekliği.
- H2: 17 px / 600 / 24 px.
- Gövde: 15 px / 400 / 22 px.
- Caption: 13 px / 400 / 18 px.
- Badge ve sekmeler: 11–12 px / 500.
- 4 px temel spacing ölçeği; sık kullanılan aralıklar 8, 12, 16, 20 ve 24 px.
- Kart iç boşluğu: 16 px.
- Kart/panel radius: 16 px.
- Buton/input radius: 12 px.
- Chip/badge radius: tam yuvarlak (9999 px).
- Kart gölgesi: `0 2px 8px rgba(33,33,33,0.04)`.
- Birincil `+` butonu gölgesi: `0 4px 12px rgba(250,183,88,0.35)`.

Mobil dokunma hedefleri en az 44 × 44 px olmalı. Web'de tablo ve filtreler dar ekranlarda taşmamalı; gerektiğinde yatay kaydırma veya responsive kart görünümü kullanılmalı.

---

# BÖLÜM A — MOBİL UYGULAMA

## 5. Mobil navigasyon

Referans görseldeki beş öğeli alt navigasyon kullanılmalı:

1. **Akış**
2. **Takvim**
3. Ortada **+ / Ekle**
4. **Talepler**
5. **Profil**

Kurallar:
- Alt navigasyon ana mobil ekranlarda sabit kalır.
- Seçili sekme Primary `#FAB758` ile vurgulanır.
- Orta `+` diğer sekmelerden görsel olarak ayrışan birincil eylemdir.
- `+` tıklandığında kullanıcıya şu işlemler sunulur:
  - Yeni Kayıt
  - Günün Sorusu (üründe mevcutsa)
  - Yeni Talep
- Story/hikâye şeridi ekleme.
- Repost / yeniden paylaşım özelliği ekleme.
- Alt navigasyonda gereksiz alt menü veya altıdan fazla ana öğe oluşturma.

## 6. Ana Akış

Ana Akış, günlük paylaşım ve deneyim içeriklerinin listelendiği ana ekrandır.

### Üst alan
- Sol tarafta Divizyon Günlük başlığı/markası.
- Sağ tarafta arama ve bildirim ikonları.
- İçerik başlangıcında gün/tarih satırı (ör. “Bugün — 10 Aralık 2025”).

### Kayıt kartı
Her kartta:
- Kullanıcı avatarı ve adı.
- Program/rol gibi kısa ikincil bilgi ve paylaşım zamanı.
- Kart menüsü (yalnızca kullanıcının yetkili olduğu eylemler).
- Kayıt metni.
- Varsa bir veya birden fazla görsel.
- Alt etkileşim satırı: **Beğen, Yorum, Kaydet**.

Kurallar:
- Beğeni ve yorum sayıları gösterilebilir.
- Kaydetme, kaydı kullanıcının kendi kaydedilenleri alanına ekler.
- **Repost / yeniden paylaşım yok.**
- Hikâye/story şeridi yok.
- Gizlilik seviyesi kartta anlaşılır olmalı: Özel kayıtlar başkalarının akışında görünmemeli.
- Kullanıcı yalnızca erişim izni olan kayıtları görebilmeli.
- Uzun metinlerde “Devamını gör” kullanılabilir.
- Görseller oranı bozulmadan, kartın genişliğine uygun gösterilmeli.

## 7. Takvim & Anılar

Takvim ekranı referanstaki aylık görünümü temel alır.

İçerik:
- Ay/yıl başlığı ve önceki/sonraki ay kontrolleri.
- Günlerden kayıt bulunanlar görsel olarak işaretlenir.
- Seçilen güne ait kayıtlar listelenir.
- Özet sayaç kartları:
  - Kayıt
  - Gün serisi
  - Ekip paylaşımı
  - Talep
- **Hafızalardan Bugün** alanında geçmiş yılların aynı gününe ait kayıtlar gösterilebilir.
- Tarihsel kayıt araması desteklenebilir.

Kurallar:
- Takvim işaretleri yalnızca kayıt varlığını belirtir; özel kayıt içeriğini yetkisiz kullanıcılara açmaz.
- Gün serisi (streak) hesaplama mantığı ve saat dilimi ürün kararıyla sabitlenmeli; farklı ekranlarda farklı hesaplanmamalı.
- Boş günlerde sade bir boş durum gösterilmeli.

## 8. Kayıt Oluştur

Referans görseldeki kayıt formu:

Alanlar:
- Günlük metni (zorunlu).
- Birden fazla fotoğraf ekleme (isteğe bağlı).
- İsteğe bağlı ruh hâli seçimi.
- Görünürlük seçimi.
- Etiketler (üründe mevcutsa).
- İsteğe bağlı bir taleple ilişkilendirme.
- Kaydet butonu.

Ruh hâli seçenekleri:
- Harika
- İyi
- Normal
- Odaklı
- Yorgun

Görünürlük seçenekleri:
- **Sadece Bana**
- **Ekiple Paylaş**
- **Program Grubu**

Kurallar:
- Yeni kaydın varsayılan görünürlüğü **Sadece Bana** olmalı.
- Görünürlük kullanıcı tarafından açıkça değiştirilmedikçe daha geniş kitleye çıkarılmamalı.
- Bir kaydı talebe bağlamak, kaydın görünürlüğünü otomatik değiştirmemeli.
- Kaydetme sırasında yükleniyor, başarı ve hata durumları gösterilmeli.
- Ağ hatasında kullanıcının yazdığı içerik mümkün olduğunca korunmalı.
- Fotoğraf ekleme ve kaldırma işlemleri anlaşılır olmalı.

## 9. Talepler — ortak Talep Akışı

**Önemli ürün kararı:** Mobilde Talepler alanı yalnızca kullanıcının kendi açtığı taleplerin listesi değildir. Bu alan, kullanıcıların açtığı taleplerin görüntülenebildiği ortak bir **Talep Akışı** olarak tasarlanmalıdır.

### Talep Akışı
- Alt navigasyondaki **Talepler** sekmesi ortak talep akışını açar.
- Kullanıcılar yetki ve görünürlük kuralları dahilinde açılmış talepleri listede görebilir.
- Her talep kartında:
  - Talep sahibi
  - Talep kategorisi
  - Talep başlığı/açıklamasından kısa bölüm
  - Oluşturulma tarihi
  - Durum etiketi
  - Öncelik etiketi (varsa)
  - Atanan ekip/kişi (kullanıcıya gösterilmesi uygunsa)
- Akışta arama ve kategori/durum filtreleri bulunabilir.
- Varsayılan sıralama en yeni talepler üstte olacak şekilde yapılabilir.
- Talep kartına dokunulduğunda talep detayına gidilir.
- Talep detayında durum geçmişi ve kullanıcıya açık yanıtlar görüntülenebilir.
- İç ekip notları mobil katılımcılara gösterilmemeli.

### Yeni talep açma
- Talep akışının altında, kolay erişilebilir **sarı `+` butonu** bulunmalı. Buton ekranın alt bölümünde sabit/floating olabilir; alt navigasyon ve cihaz güvenli alanıyla çakışmamalı.
- `+` butonuna basıldığında **Yeni Talep Oluştur** ekranı açılır.
- Yeni talep formu alanları:
  - Talep kategorisi
  - Talep başlığı (ürün modelinde ayrı alan varsa)
  - Talep açıklaması (zorunlu)
  - Belge / fotoğraf ekleme (isteğe bağlı)
  - Öncelik: Normal / Öncelikli
- Kategoriler:
  - Ekipman Desteği
  - Çalışma Alanı
  - Mentorluk
  - Diğer
- Gönderimden sonra talep ortak akışta, erişim kurallarına uygun şekilde görünür ve sahibi kendi talebini takip edebilir.
- Başarılı gönderim sonrası kullanıcıya onay mesajı gösterilmeli.

### Talep gizliliği
- “Herkes talepleri görebilir” davranışı, uygulamanın tanımlı kullanıcı kitlesi içinde ortak talep akışı anlamındadır; anonim/internete açık erişim anlamına gelmez.
- Talep açıklamasında hassas bilgi bulunabileceği için ürünün erişim politikası açık olmalı.
- Yönetici/ekip içi notları ve özel değerlendirmeler katılımcılara açılmamalı.
- Eğer bazı talepler gizli/kişiye özel olacaksa bu durum talep oluşturma sırasında açıkça seçtirilmeli ve varsayılan davranış ürün sahibi tarafından onaylanmalı.

## 10. Profil

Referans profil ekranındaki düzen:
- Profil fotoğrafı/avatar.
- Ad soyad.
- Kullanıcı adı.
- Kısa biyografi.
- Program/rol bilgisi.
- İstatistik kartları: kayıt, talep ve ürünün tanımladığı diğer anlamlı sayılar.
- **Kayıtlarım** ve **Taleplerim** sekmeleri.
- Profil düzenleme ve ayarlar erişimi.

Sekmeler:
- Dokunarak değiştirilebilmeli.
- Uygun cihazlarda yatay kaydırma ile de değiştirilebilmeli.
- Seçili sekme net biçimde ayırt edilmeli.

Kayıtlarım:
- Kullanıcının kendi oluşturduğu kayıtları listeler.
- Filtreler: Tümü, Özel Günlüklerim, Paylaştıklarım, Kaydedilenler.
- Kaydedilenler, kullanıcının oluşturduğu kayıtlarla karıştırılmamalı; ayrı bir filtre/koleksiyon olmalı.

Taleplerim:
- Kullanıcının kendi açtığı talepler ve bunların güncel durumları gösterilir.
- Bu kişisel görünüm, ortak Talep Akışı'nın yerine geçmez; kullanıcı kendi taleplerini ayrıca filtreleyip takip edebilir.

Takipçi/takip edilen sosyal ağı v1 kapsamına dahil edilmemeli; ayrıca ürün kararı alınırsa eklenmeli.

---

# BÖLÜM B — WEB ADMIN PANELİ

## 11. Genel yerleşim

Web Admin, mobil uygulamadan ayrı bir operasyon arayüzüdür.

### Sol sidebar
- Sabit koyu arka plan: `#212121`.
- Yaklaşık 240 px genişlik.
- Üstte logo/ürün adı.
- Menü öğeleri:
  1. Dashboard
  2. Kayıtlar
  3. Talepler
  4. Katılımcılar
  5. Program & Takvim
  6. Raporlar
  7. Ayarlar
- Aktif menü Primary `#FAB758` tonunda arka plan/vurgu ile belirtilir.
- Alt bölümde oturum açmış yönetici avatarı, adı ve rolü gösterilir.

### Üst çalışma alanı
- Açık canvas arka planı.
- Üst araç çubuğunda sayfa başlığı/arama, bildirim, tarih seçimi ve bağlama göre **Yeni Kayıt** gibi birincil aksiyon bulunabilir.
- İçerik beyaz kart/paneller içinde düzenlenir.
- Sidebar dışındaki içerik farklı ekran genişliklerine uyum sağlamalı.

## 12. Dashboard — Genel Özet

Referans görseldeki Dashboard düzenini temel al.

### KPI kartları
Üst sırada dört özet kartı:
- Toplam Günlük Girişi
- Bekleyen Talepler
- Aktif Katılımcı
- Bugünkü Girişler

Kartlarda ana sayı belirgin; varsa önceki döneme göre değişim küçük ikincil metin olarak gösterilir. Sayılar gerçek backend verisinden gelmeli; statik/uydurma değer kullanılmamalı.

### Günlük Kayıt Aktivitesi
- Zaman serisi alan/çizgi grafiği.
- Günlük veya seçilen zaman aralığına göre kayıt sayısı.
- Grafik başlığında ve eksenlerde dönem/birim açık olmalı.

### Son Kayıtlar ve Özet
- Son eklenen kayıtların kısa listesi.
- Avatar, katılımcı adı, kayıt başlığı/özet ve görünürlük etiketi.
- Yetkisiz özel kayıt içeriği bu alanda gösterilmemeli.

### Talep Kategorileri Dağılımı
- Donut/pasta grafik.
- Kategori adı, adet veya yüzde bilgisi.
- Renkler kategori ayrımını desteklemeli; yalnızca renge güvenilmemeli.

## 13. Kayıtlar & İçerik Yönetimi

Kayıtlar sayfası tablo/list görünümünde olmalı.

Sekmeler:
- Tümü
- Özel Günlükler
- Ekip Notları
- Program
- Arşiv

**Özel Günlükler sekmesi:** Yalnızca açıkça yetkilendirilmiş roller ve izinler kapsamında erişilebilir. Yönetici rolüne sahip olmak tek başına özel günlükleri görme hakkı vermez.

Filtreler:
- Tarih aralığı
- Katılımcı
- Görünürlük
- Kategori/tür
- Arama

Tablo sütunları:
- Seçim kutusu
- Kayıt başlığı/ilk satır özeti
- Yazar
- Tarih
- Görünürlük
- Gerekli ise kategori/durum

Olası yönetim aksiyonları, rol iznine bağlı olarak:
- Ekibe/mentora yönlendir
- Program notlarına ekle
- Arşivle
- Arşivden geri yükle
- Detayını görüntüle

Kurallar:
- Arşivleme ile silme birbirinden farklı işlemlerdir.
- İçeriğin görünürlüğü, kayıt yönlendirme işlemi nedeniyle sessizce değişmemeli.
- Toplu işlemlerde etkilenecek kayıt sayısı ve işlem açıkça belirtilmeli.
- Tablo boş, yükleniyor ve hata durumlarını desteklemeli.

## 14. Talepler & İş Akışı — Web

Talepler yönetimi, mobildeki ortak Talep Akışı'nın operasyon tarafıdır.

### İş akışı / Kanban

Sütunlar:
1. **Yeni Talepler**
2. **Süreçte**
3. **Onay Bekliyor**
4. **Tamamlandı**

Her talep kartında:
- Talep başlığı
- Talep sahibi
- Kategori
- Oluşturulma tarihi
- Öncelik
- Atanan kişi/ekip (varsa)
- Durum

Kullanıcılar rol izinlerine göre:
- Talebi bir ekip/mentora atayabilir.
- Sorumlu değiştirebilir.
- Durumu ilerletebilir.
- Talep detayını açabilir.
- Kullanıcıya açık yanıt ekleyebilir.
- İç ekip notu ekleyebilir.

### Durum kuralları
- Yeni → Süreçte → Onay Bekliyor → Tamamlandı temel akıştır.
- Gerçek iş ihtiyacına göre izin verilen geçişler tanımlanmalı; kullanıcı arayüzü geçersiz geçişi engellemeli.
- Her durum değişikliği kim, ne zaman ve hangi gerekçeyle değiştirdi bilgisiyle geçmişe yazılmalı.
- İç notlar ile kullanıcıya gösterilen yanıtlar veri ve arayüz seviyesinde ayrılmalı.
- Tamamlandı durumu, talebin silindiği anlamına gelmez.
- Talep sahibi kendi talebinin durumunu ve kendisine açık yanıtları görebilmeli.

### Liste görünümü
Kanban'a ek olarak filtrelenebilir tablo/list görünümü desteklenebilir. Arama, kategori, durum, öncelik, tarih ve atanan kişi filtreleri kullanılabilir.

## 15. Katılımcı & Program Paneli

Katılımcılar sayfası:
- Katılımcı adı ve avatarı.
- Katılım tarihi.
- Toplam kayıt/günlük girişi.
- Talep sayısı.
- Program/ekip bilgisi.
- Gerekli ise aktiflik durumu.

Program & Takvim:
- Program ve ekipleri listeleme.
- Program tarihlerini/takvimini görüntüleme.
- Katılımcıları program veya ekiple ilişkilendirme.
- Program kapsamındaki kayıtları ve etkinlikleri görme.
- Yetkili kullanıcıların program bilgilerini düzenlemesi.

Katılımcı verileri yalnızca ilgili rolün erişim yetkisi kapsamında gösterilmeli.

## 16. Raporlar

- Günlük kayıt aktivitesi.
- Talep kategorileri dağılımı.
- Talep durumları ve çözüm süreleri (veri mevcutsa).
- Katılımcı/program bazlı özetler.
- Tarih aralığı filtresi.
- Grafiklerin yanında erişilebilir metinsel özet veya tablo alternatifi.

Rapor metriklerinin tanımı net olmalı. Örneğin “aktif katılımcı” hangi zaman aralığında hangi eylemi yapan kişiyi ifade ediyor, ürün genelinde tek biçimde tanımlanmalı.

## 17. Ayarlar

- Kullanıcı/rol yönetimi.
- Program ve ekip ayarları.
- Kategori ve durum yapılandırmaları (ürün mimarisi izin veriyorsa).
- Bildirim tercihleri.
- Genel uygulama ayarları.

Güvenlik ve erişim ayarları yalnızca yetkili rollerce değiştirilebilir.

---

# BÖLÜM C — ERİŞİM, GÜVENLİK VE KALİTE

## 18. Roller ve yetkilendirme

Önerilen rol grupları:
- Katılımcı
- Ekip Üyesi / Mentor
- Program Yöneticisi
- Sistem Yöneticisi

Kesin izin matrisi mevcut backend ve ürün kararlarıyla doğrulanmalı. UI'da bir butonu gizlemek tek başına güvenlik değildir; API ve veritabanı seviyesinde de yetki kontrolü uygulanmalı.

Özellikle:
- **Sadece Bana** kayıtları varsayılan olarak başka kullanıcılar ve admin tarafından görülemez.
- Admin rolü özel günlük erişimini otomatik olarak vermez.
- Ekip/Program görünürlüğü yalnızca ilgili üyelik ve izinlere göre çalışır.
- Talep akışındaki ortak görünürlük, tanımlı uygulama kullanıcı kitlesiyle sınırlıdır.
- İç ekip notları katılımcılara açılmaz.
- Bir kaydı ekibe yönlendirmek görünürlüğü otomatik değiştirmez.
- Yetkisiz veriler API yanıtına dahil edilmemeli; yalnızca frontend'de saklanmamalı.

## 19. Durumlar ve kullanıcı geri bildirimi

Tüm temel ekranlarda şu durumları tasarla:
- Loading / skeleton
- Empty state
- Error state
- Offline / bağlantı yok
- Başarılı işlem bildirimi
- Yetki yok / erişim reddedildi

Hata mesajları kullanıcıya ne olduğunu ve mümkünse ne yapabileceğini söylemeli. Form verisi hata nedeniyle gereksiz yere kaybolmamalı.

## 20. Erişilebilirlik ve responsive

- WCAG 2.2 AA hedeflenmeli; gerçek uyumluluk test edilmeden “uyumlu” olduğu iddia edilmemeli.
- Metin ve arka plan kontrastı kontrol edilmeli.
- Renk tek başına anlam taşımamalı.
- İkon-only butonların erişilebilir adı olmalı.
- Klavye ile gezinme ve görünür focus durumu desteklenmeli.
- Mobil dokunma alanları en az 44 × 44 px olmalı.
- Ekran okuyucu etiketleri eklenmeli.
- Reduced motion tercihi dikkate alınmalı.
- Web paneli masaüstü öncelikli olsa da tablet/dar ekranlarda kullanılabilir kalmalı.
- Mobil ekranlar farklı telefon genişliklerinde taşma yapmamalı.

## 21. Ürün kararına ihtiyaç duyan noktalar

Aşağıdaki konuları mevcut kod ve ürün sahibi kararıyla doğrulamadan varsayma:
1. Talep akışında tüm taleplerin hangi kullanıcı grubuna açık olacağı ve gizli talep seçeneği bulunup bulunmayacağı.
2. Talep sahibinin talebini iptal edip edemeyeceği.
3. Tamamlandı durumuna geçiş yetkisi.
4. Gün serisi (streak) hesaplama kuralı ve saat dilimi.
5. Yorumların moderasyon ve silme yetkileri.
6. Arşivlenen kayıtların geri yüklenmesi ve saklama politikası.
7. Özel günlükleri görme izni verilebilecek roller.
8. Takipçi/takip edilen sisteminin ileride kapsama alınıp alınmayacağı.

---

# BÖLÜM D — UYGULAMA VE KABUL KRİTERLERİ

## 22. Uygulama talimatları

Claude için çalışma sırası:
1. Repository yapısını, kullanılan framework'leri, mevcut route/screen yapısını ve tasarım token'larını incele.
2. Mevcut backend/API ve yetkilendirme kurallarını incele; var olmayan endpoint veya alanları varmış gibi kullanma.
3. İki referans görseli aç ve mobil/Web Admin ekranlarını ayrı ayrı eşleştir.
4. Önce ortak renk, tipografi, spacing ve component sistemini oluştur veya mevcut sistemi bu kurallara uyumlu hale getir.
5. Mobil ekranları ve Web Admin ekranlarını birbirinden bağımsız layout'lar olarak uygula.
6. Talep akışını ortak akış olarak uygula; kullanıcının kendi taleplerini ayrıca filtreleyebilmesini sağla.
7. Mevcut testleri çalıştır; etkilenen alanlar için uygun test ekle/güncelle.
8. Sonuçta değişen dosyaları, tamamlanan ekranları, eksik backend gereksinimlerini ve çalıştırılan testleri raporla.

**Önemli:** Mevcut mimariyi incelemeden büyük çaplı yeniden yazım yapma. Gerçek olmayan örnek veriyle canlı ekranı doldurma. Backend desteği olmayan davranışları tamamlanmış gibi sunma; eksik bağımlılığı açıkça raporla.

## 23. Kabul kontrol listesi

### Mobil
- [ ] Alt navigasyonda Akış, Takvim, +, Talepler, Profil bulunuyor.
- [ ] Story/hikâye şeridi bulunmuyor.
- [ ] Repost/yeniden paylaşım bulunmuyor.
- [ ] Akış kartlarında Beğen, Yorum, Kaydet çalışıyor.
- [ ] Takvim kayıt günlerini işaretliyor ve seçilen günün kayıtlarını gösteriyor.
- [ ] Yeni kayıt formunda metin, fotoğraf, ruh hâli ve görünürlük alanları mevcut.
- [ ] Yeni kayıt varsayılan olarak Sadece Bana.
- [ ] Talepler sekmesi ortak talep akışını gösteriyor.
- [ ] Talep akışının altında sarı + butonu bulunuyor ve yeni talep formunu açıyor.
- [ ] Kullanıcı kendi taleplerini ayrıca profilindeki Taleplerim alanında takip edebiliyor.
- [ ] Profilde Kayıtlarım / Taleplerim sekmeleri çalışıyor.

### Web Admin
- [ ] Sabit koyu sidebar ve açık çalışma alanı referansa uyuyor.
- [ ] Sidebar'da Dashboard, Kayıtlar, Talepler, Katılımcılar, Program & Takvim, Raporlar, Ayarlar var.
- [ ] Dashboard KPI kartları gerçek veriyi gösteriyor.
- [ ] Günlük kayıt aktivitesi grafiği çalışıyor.
- [ ] Son kayıtlar ve talep kategori dağılımı alanları mevcut.
- [ ] Kayıtlar sayfasında sekmeler, filtreler ve arama çalışıyor.
- [ ] Özel günlük erişimi yetkiye bağlı.
- [ ] Talepler Kanban'ında Yeni, Süreçte, Onay Bekliyor, Tamamlandı sütunları var.
- [ ] Atama, durum güncelleme ve durum geçmişi doğru çalışıyor.
- [ ] İç notlar katılımcı görünümüne sızmıyor.
- [ ] Katılımcı ve program ekranları mevcut.

### Genel kalite
- [ ] Loading, empty, error ve offline durumları ele alındı.
- [ ] Mobil ve web responsive kontrolleri yapıldı.
- [ ] Yetki kontrolleri backend/API seviyesinde doğrulandı.
- [ ] Mevcut testler geçti veya başarısızlıklar raporlandı.
- [ ] Uydurma veri, çalışmayan buton veya sahte başarı mesajı yok.

---

**Son tasarım ilkesi:** Mobil uygulama, ilk görseldeki sıcak ve sade günlük deneyimini; Web Admin ise ikinci görseldeki koyu sidebar + açık dashboard/panel düzenini izlemelidir. İki yüzey aynı renk ve tipografi sistemini paylaşmalı, ancak kullanım amaçlarına uygun farklı bilgi yoğunluğuna sahip olmalıdır.
