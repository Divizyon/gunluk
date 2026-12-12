# AGENTS.md

Bu repoda çalışan herkes (insanlar ve Claude Code, Codex, Cursor, Copilot gibi kodlama ajanları) için ortak kurallar.
Kuralların tek kaynağı bu dosyadır. `CLAUDE.md` bunu içe aktarır ve yalnızca Claude'a özel kısmı ekler; kural kopyalanmaz.

## Proje
Divizyon Günlüğü: katılımcı mobilden günlük kayıt bırakır, öneri ya da destek talebi açar;
program ekibi web panelinden kayıtları arar ve talepleri sonuçlandırır.
**Ayrı backend yok:** mobil ve web doğrudan Supabase'e bağlanır, yetkiyi veritabanında RLS korur.
Kararların dayanağı: Teknik Altyapı Kararları (26 Kasım) ve teknik dokümantasyon.

## Dört temel kural
1. **Araç yazar, insan sorumludur.** Kodu kim üretirse üretsin, PR'ı açan kişi her satırını okumuş ve anlamış olmalı.
2. **Bilinmeyen tahminle doldurulmaz.** Kabul kriterinde ya da kararlarda karşılığı olmayan bir davranışa ihtiyaç varsa iş durdurulur, soru task'a ya da PR'a yazılır.
3. **Şeffaflık.** PR açıklamasının sonuna "Araç kullanımı" satırı eklenir: hangi araç, hangi dosyalar, hangi komutlarla doğrulandı.
4. **Dosya adları İngilizce.** Dosyalar Türkçe değil İngilizce adlandırılır (`giris-ekrani.tsx` değil `login-screen.tsx`).

## Yapı
- `apps/mobile`: React Native + Expo (TypeScript). Kendi kuralları: `apps/mobile/AGENTS.md`
- `apps/web`: Next.js App Router (TypeScript), Vercel'de. Kendi kuralları: `apps/web/AGENTS.md`
- `packages/shared`: web ve mobilin ortak kodu (`@gunluk/shared`). Supabase istemcisi ve üretilen tipler buraya gelecek.
- `packages/config`: ortak TypeScript ayarları (`@gunluk/config`)
- Veritabanı şeması, RLS ve migration'lar bu repoda **değil**, `divizyon-veri` reposunda.

`apps/mobile` ile `apps/web` birbirini import etmez; ortak kod `packages/` altına taşınır.

## Komutlar
Node 26 LTS (`.nvmrc`) ve npm. Komutları repo kökünden çalıştır.

| İş | Komut |
|---|---|
| Kurulum | `nvm use && npm ci` (nvm-windows: `nvm use 26 && npm ci`) |
| Ortam değişkenleri | `.env.example` dosyasını `.env.local` olarak kopyala; değerleri TL'den al |
| Web'i başlat | `npm run dev:web` |
| Mobili başlat | `npm run dev:mobile` |
| Lint | `npm run lint` |
| Tip kontrolü | `npm run typecheck` |
| Build | `npm run build` |
| Test | `npm run test` (test aracını QA seçecek) |

- Paket eklerken hedef workspace'i belirt: `npm install <paket> --workspace @gunluk/web`.
- Mobilde paket `apps/mobile` içinden `npx expo install <paket>` ile eklenir; SDK ile uyumlu sürümü seçer.
- PR açmadan önce `lint`, `typecheck` ve `build` yeşil olmalı.

## Kod kuralları
- TypeScript, `strict` açık. `any` kullanma; tipi bilmiyorsan `unknown` ile başla.
- Veriye `supabase-js` ve veritabanından üretilen tiplerle eriş. Üretilen tip dosyası elle düzenlenmez. **ORM yok.**
- İstemcide (mobil ve tarayıcı) yalnızca **publishable key** bulunur. Secret key yalnızca sunucuda çalışan dosyada (`server-only`) ve Edge Function'da; `NEXT_PUBLIC_` ya da `EXPO_PUBLIC_` değişkenlerine girmez.
- Panelde "bu kullanıcı kim?" sorusu sunucuda, Supabase'e doğrulatılarak cevaplanır (`auth.getUser()`); çerezden okunan oturum bilgisine (`getSession()`) yetki için güvenilmez.
- Yetkiyi arayüzde gizleyerek sağlama; asıl korumayı RLS yapar.
- Direktörlük rolüne kişi bazlı veri gösterme; yalnızca toplu sonuç.
- Görseller özel bucket'ta; erişim yalnızca imzalı URL ile.
- Program İzleme'ye veri yalnızca `pizle_gunluk_v1` görünümüyle verilir; başka ürünün tablolarına dokunulmaz.
- Kullanıcıya gösterilen hata mesajı iç ayrıntı (SQL, stack trace, anahtar) içermez; hata yutulmaz, kaydedilir.
- İsimlendirme: bileşen dosyaları `PascalCase.tsx`, diğer dosyalar `kebab-case.ts`. Türkçe karakter kullanılmaz.

## Git ve PR akışı
Ayrıntı ve sorun giderme: [`docs/gelistirme-standartlari.md`](docs/gelistirme-standartlari.md).

- Dal: `feature/CU-<clickup-id>-<kisa-aciklama>`; küçük harf, Türkçe karakter yok. Başka adla dal açılamaz.
- Dallar `dev`'den açılır, PR `dev`'e açılır. `main`'e yalnızca Tech Lead'in release PR'ı açılır.
- Bir task, bir PR. PR başlığı: `CU-<id> · Ne yapıldı` (squash commit başlığı olur); açıklamada ClickUp linki ve nasıl test edildiği.
- Başkasının task'ına PR açmadan önce sahibiyle konuş; aynı iş iki kez yapılmaz.
- Onay ve merge yalnızca **Tech Lead**'de (Tech Lead yoksa DevOps). `dev`'e **squash merge**; `dev` → `main` release'i **merge commit**.

## Yapma
- Secret, anahtar, şifre, gerçek kişi verisi ya da `.env` / `.env.local` commit etme; repo herkese açık.
- `main`'e ya da `dev`'e doğrudan push etme; force push yapma.
- ORM ya da ayrı bir backend/API katmanı ekleme.
- Tablo, RLS ya da şema değişikliğini bu repoda yapma; `divizyon-veri`'de PR aç.
- `ios/` ve `android/` klasörlerini elle oluşturma ya da düzenleme; EAS bulutta üretir.
- Dosyayı upload ile yükleyip mevcut içeriğin üzerine yazma; değişikliği dal üzerinde yap.

## Daha fazlası
- Kurulum ve proje tanımı: [`README.md`](README.md)
- Mimari kararlar: [`docs/adr/`](docs/adr/)
- Katkı: [`CONTRIBUTING.md`](CONTRIBUTING.md)
