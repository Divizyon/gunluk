# Altyapı

Bu belge Günlük'ün hangi ortamlarda çalıştığını, adreslerini ve bir değişikliğin koddan demoya nasıl gittiğini (pipeline) anlatır. Bir şey çalışmıyorsa önce sondaki **Sorun giderme** bölümüne bak.

Sorumlu: DevOps (Kerem Şahin). Dal ve PR kuralları [`gelistirme-standartlari.md`](gelistirme-standartlari.md) dosyasında, ortam değişkenleri [`ortam-degiskenleri.md`](ortam-degiskenleri.md) dosyasında.

## 1. Ortamlar

| Ortam | Ne için | Adres | Veritabanı | Nasıl güncellenir | Durum |
|---|---|---|---|---|---|
| Yerel | Geliştirme | Web: `http://localhost:3000` · Mobil: Expo Go ile QR | `dev` Supabase | Kendi bilgisayarında `npm run dev:web` / `npm run dev:mobile` | Hazır |
| PR önizlemesi | Birleştirmeden önce PO ve QA kontrolü | Her PR'a Vercel yorum olarak ekler | `dev` Supabase | Her PR'da otomatik | Hazır |
| Test (`dev` dalı) | Birleşen işlerin birlikte denenmesi | https://gunluk-git-dev-divizyons-projects.vercel.app | `dev` Supabase | PR `dev`'e birleşince otomatik | Hazır |
| Demo (`main` dalı) | Program ekibine ve review'lara gösterilen sürüm | https://gunluk-nu.vercel.app · aynı yayın: https://gunluk.divizyon.dev | `demo` Supabase | Release PR'ı `main`'e birleşince otomatik | Adres açık, ama henüz `main`'i göstermiyor (aşağıya bak) |
| Mobil test build'i | Telefona kurulabilen test sürümü | `<EAS build linki>` (T17'de yazılacak) | T17'de belirlenecek | Tech Lead EAS'te tetikler | T17 bekliyor |

**Adresler geçici.** Kalıcı adresler `divizyon.dev` altında olacak; hangi adresin hangi ortama verileceğini program ekibi belirliyor. Belli olunca bu tablo güncellenir.

**Demo şu an eski bir kopya.** `main`'e henüz release yapılmadı, bu yüzden demo adresinde Vercel kurulurken yayınlanmış eski bir sürüm (1 Aralık civarı) duruyor. İlk release PR'ı (`dev` → `main`) birleşince demo `main`'i göstermeye başlar.

**Veritabanı henüz bağlı değil.** Tablodaki Veritabanı sütunu planı gösterir. Supabase projeleri T16 ile bağlanacak; o zamana kadar hiçbir ortam veritabanına bağlanmaz.

**Supabase projeleri:**
- `dev`: ortak geliştirme veritabanı, yalnızca sentetik (sahte) veri. Herkes yerelde buna bağlanır; yerelde veritabanı kurulmaz.
- `demo`: demo veritabanı. Değişiklik program ekibinin onayıyla yapılır.
- Şema, RLS ve migration'lar bu repoda değil, `divizyon-veri` reposunda.

## 2. Pipeline: koddan demoya

```
feature/CU-xxx ──PR──▶ CI ──onay──▶ dev (squash) ──release PR──▶ main (merge commit)
                        │                  │                            │
                  lint, tip kontrolü,   test ortamı                   demo
                  build, test           (Vercel, T15)               (Vercel, T15)
```

1. Geliştirici `dev`'den bir `feature/CU-...` dalı açar ve `dev`'e PR açar.
2. **CI** (GitHub Actions) PR'da kendiliğinden çalışır. Ayrıntısı aşağıda.
3. Tech Lead inceler ve onaylar. CI yeşil ve onay varsa **squash** ile `dev`'e birleştirir (Tech Lead yoksa DevOps).
4. Tech Lead belli aralıklarla `dev` → `main` release PR'ı açar ve **merge commit** ile birleştirir.
5. Vercel `dev` ve `main` dallarını kendi ortamlarına yayınlar.

### CI adımları

Dosya: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). `dev` ya da `main`'e açılan her PR'da temiz bir Ubuntu makinede sırayla çalışır:

| Sıra | Adım | Komut | Ne yakalar |
|---|---|---|---|
| 1 | Kodu indir | `actions/checkout` | |
| 2 | Node kur | `.nvmrc`'deki sürüm (26) | Yanlış Node sürümüyle çalışmayı önler |
| 3 | Paketleri kur | `npm ci` | `package-lock.json` ile `package.json` uyuşmazlığı |
| 4 | Lint | `npm run lint` | Kod kuralı ihlalleri |
| 5 | Tip kontrolü | `npm run typecheck` | TypeScript tip hataları |
| 6 | Build | `npm run build` | Derlenmeyen kod |
| 7 | Test | `npm run test` | Bozulan davranış (test aracını QA seçecek) |

- Bir adım kırmızı olursa sonraki adımlar çalışmaz ve PR birleştirilemez. CI, `dev` ve `main` kurallarında **zorunlu kontrol**dür.
- Aynı PR'a yeni commit gelirse eski çalışma iptal edilir, yenisi başlar.
- CI'da gerçek anahtar yoktur; kod build sırasında anahtara ihtiyaç duymamalıdır.
- Süre sınırı 15 dakikadır. Bugün bir çalışma yaklaşık 30–60 saniye sürüyor.

### Diğer otomatik kontroller

| Ne | Ne yapar | Ayar |
|---|---|---|
| Dependabot | Haftada bir npm paketlerini ve GitHub Actions sürümlerini kontrol eder, güncelleme için `dev`'e PR açar. Küçük güncellemeleri (minor, patch) tek PR'da toplar. | [`.github/dependabot.yml`](../.github/dependabot.yml) |
| Dependabot uyarıları | Kullanılan bir pakette güvenlik açığı çıkarsa repo **Security** sekmesinde uyarı açar. | GitHub ayarı |
| Secret scanning + push protection | Koda konmuş anahtar ya da şifreyi push sırasında yakalar ve push'u reddeder. | GitHub ayarı |
| CODEOWNERS | Her PR'a Tech Lead'leri inceleyici olarak ekler; onayları zorunludur. | [`.github/CODEOWNERS`](../.github/CODEOWNERS) |

## 3. Sorun giderme

### `npm ci` hata veriyor: "can only install packages when your package.json and package-lock.json are in sync"
**Neden:** Biri `package.json`'a paket eklemiş ama güncel `package-lock.json`'u commit etmemiş.
**Çözüm:** Paketi ekleyen kişi kendi dalında `npm install` çalıştırıp değişen `package-lock.json`'u da commit etmeli. Paket eklerken hedef workspace'i belirt: `npm install <paket> --workspace @gunluk/web`.

### Yerelde her şey geçiyor ama CI kırmızı
**Neden:** Genelde üç sebepten biri:
1. **Node sürümü farklı.** CI Node 26 kullanır. `node -v` 26 ile başlamıyorsa `nvm use` çalıştır (Windows'ta `nvm use 26`).
2. **Dosya commit edilmemiş.** Yerelde var olan bir dosya push edilmemiş. `git status` ile kontrol et.
3. **Kod `.env.local`'e bağlı.** Yerelde anahtar var, CI'da yok. Build sırasında anahtar okuyan kodu düzelt; anahtar yalnızca çalışma anında okunmalı.

**Çözüm:** PR'daki ❌ yanındaki **Details**'ten kırmızı adımı bul. Yerelde temiz kurulumla aynı adımı dene:
```bash
nvm use
npm ci
npm run lint && npm run typecheck && npm run build && npm run test
```

### Expo Go QR kodu okuyunca uygulama açılmıyor
**Neden:** Telefon ile bilgisayar aynı ağda değil ya da ağ (okul, kafe Wi-Fi'ı) cihazların birbirini görmesini engelliyor.
**Çözüm:** İkisini aynı Wi-Fi'a bağla. Olmazsa tünel ile başlat:
```bash
npm run start -w apps/mobile -- --tunnel
```

### `.env.local`'i değiştirdim ama uygulama eski değeri kullanıyor
**Neden:** Next.js ve Expo ortam değişkenlerini başlarken okur. Çalışırken yapılan değişikliği görmezler.
**Çözüm:** Çalışan sunucuyu `Ctrl+C` ile durdur ve yeniden başlat. Expo'da önbelleği de temizle:
```bash
npm run start -w apps/mobile -- --clear
```

### `localhost:3000` açılmıyor ya da başka bir uygulama açılıyor
**Neden:** 3000 portunu başka bir program kullanıyor. Next.js bu durumda başka bir port seçer.
**Çözüm:** `npm run dev:web` çıktısında yazan adresi (örnek: `http://localhost:3001`) aç.
