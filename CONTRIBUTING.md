# Katkı Rehberi

Bu rehber kısa tutuldu. Ayrıntı ve sorun giderme için [`docs/gelistirme-standartlari.md`](docs/gelistirme-standartlari.md), yapay zekâ araçlarının kuralları için [`AGENTS.md`](AGENTS.md) dosyasına bak.

## Akış

```
feature/CU-<clickup-id>-kisa-aciklama ──(PR, squash)──▶ dev ──(release PR, merge commit)──▶ main
```

- `dev` varsayılan daldır ve test ortamıdır. `main` demodur.
- `dev` ve `main`'e doğrudan push yapılamaz. Herkes için geçerlidir, yöneticiler dahil.
- Her iş bir ClickUp task'ıdır. Task olmadan dal açılmaz.

## 1. Dal adı

Biçim: `feature/CU-<clickup-id>-kisa-aciklama`. Küçük harf, Türkçe karakter yok, kelimeler `-` ile ayrılır. `<` ve `>` yazılmaz.

Örnek: `feature/CU-z8r3fe7ztc-readme`

Biçime uymayan dal adı GitHub tarafından reddedilir.

## 2. Commit mesajı

Kısa ve ne yaptığını söyleyen tek cümle. Commit mesajı `dev`'e girerken squash ile zaten PR başlığına dönüşür; bu yüzden asıl önemli olan PR başlığıdır.

Örnek: `README'ye çalıştırma adımları eklendi`

Parola, anahtar, token ve `.env` dosyası commit'lenmez. Push koruması gizli anahtar içeren push'u engeller.

## 3. Pull request

- **Başlık:** `CU-<clickup-id> · açıklama`. Başlık `dev`'e squash commit başlığı olur.
  Örnek: `CU-z8r3fe7ztc · README'ye çalıştırma adımları eklendi`
- **Açıklama:** PR şablonu otomatik gelir. ClickUp linki, değişikliğin özeti, nasıl test edildiği ve arayüz değiştiyse ekran görüntüsü yazılır.
- **Araç kullanımı:** Yapay zekâ aracı kullandıysan açıklamanın sonuna bir satır eklenir (ör. `Araç kullanımı: Claude ile taslak, elle gözden geçirildi`). Kullanmadıysan "kullanılmadı" yaz.
- Hazır değilse **Draft** aç. Draft PR birleştirilemez.
- Mevcut bir dosyayı değiştirirken GitHub'da "Upload files" ile üzerine yazma. Dosyayı aç, kalem simgesiyle düzenle ya da yerelde değiştirip push et. Yükleme, dosyanın eski içeriğini siler.

## 4. İnceleme

- En az **1 onay** gerekir. Kendi PR'ını onaylayamazsın.
- Açık yorum varsa birleştirilemez; yorumları çözüp kapat.
- Onaydan sonra yeni commit gelirse onay düşer, yeniden onay istenir.
- Yorumlar üç etiketle yazılır: **gerekli** (düzeltilmeden birleşmez), **öneri**, **soru**.
- İnceleyen şunlara bakar: görev amacına uyuyor mu, güvenlik (anahtar, yetki), test edilmiş mi, dokümanlar güncel mi.

## 5. Birleştirme (merge)

- Birleştirme şartları: **yeşil CI**, **Tech Lead onayı** ve çözülmüş yorumlar. (CI henüz kurulmadı; kurulana kadar şart yalnızca onay ve yorumlardır.)
- Merge yetkisi yalnızca **Tech Lead**'dedir. Tech Lead olmadığında DevOps birleştirir. Developer kendi PR'ını birleştirmez.
- `dev`'e yalnızca **Squash and merge**. Dal otomatik silinir.
- `dev` → `main` release PR'ını Tech Lead açar ve yalnızca **Create a merge commit** ile birleştirir.

## 6. Güvenlik

- Yerel ayar `.env.local` dosyasındadır; repoya girmez.
- İstemcide yalnızca publishable key bulunur. Secret key yalnızca sunucuda ve platform ortam değişkenlerinde durur.
- Veritabanı şeması, RLS ve migration bu repoda değil `divizyon-veri` reposunda değişir.
- Yeni bağımlılık eklemeden önce Tech Lead'e sor.

## Komutlar

`npm run dev:web`, `npm run dev:mobile`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`
