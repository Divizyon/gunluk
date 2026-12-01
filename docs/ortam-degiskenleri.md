# Ortam değişkenleri

Hangi değişkenin hangi ortamda, nerede durduğunu ve gizli olup olmadığını gösteren tablo. Yeni bir değişken eklenince önce bu tablo ve ilgili `.env.example` güncellenir.

## Kural
- `NEXT_PUBLIC_` ve `EXPO_PUBLIC_` ile başlayan değişkenler **uygulamanın içine gömülür**; tarayıcıda ya da telefonda herkes görebilir. İçlerine yalnızca gizli olmayan değerler girer.
- Gizli değerler bu öneklerle adlandırılmaz, istemci koduna girmez, geliştiricilere dağıtılmaz.
- Gerçek değerler repoya girmez. Yerelde `.env.local` dosyasında durur (git bu dosyayı yok sayar); sunucuda Vercel ve EAS ayarlarında durur.

## Tablo

| Değişken | Uygulama | Ortam | Nerede durur | Gizli mi |
|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | web | dev, demo | Vercel env · yerelde `apps/web/.env.local` | Hayır |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | web | dev, demo | Vercel env · yerelde `apps/web/.env.local` | Hayır |
| `SUPABASE_SECRET_KEY` | web (yalnızca sunucu) | dev, demo | Yalnızca Vercel env; DevOps girer | **Evet** |
| `EXPO_PUBLIC_SUPABASE_URL` | mobil | dev, demo | EAS env (profil başına) · yerelde `apps/mobile/.env.local` | Hayır |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | mobil | dev, demo | EAS env (profil başına) · yerelde `apps/mobile/.env.local` | Hayır |
| SMTP sunucu / port / kullanıcı | Supabase Auth | demo | Supabase panel → Authentication → SMTP | Hayır |
| SMTP şifresi | Supabase Auth | demo | Supabase panel → Authentication → SMTP | **Evet** |

SMTP bilgileri uygulama koduna hiç girmez; giriş e-postalarını Supabase gönderir.

## Ortam eşleşmesi

| Ortam | Supabase projesi | Web | Mobil |
|---|---|---|---|
| dev | dev | Vercel: `dev` dalı ve PR önizlemeleri | EAS `dev` profili |
| demo | demo | Vercel: `main` (production) | EAS `demo` profili |

## Yerelde kurulum
```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env.local
```
Bu komutlar Windows PowerShell'de de aynen çalışır. Windows cmd (Komut İstemi) kullanıyorsan yollarda `\` olmalı:
```bat
copy apps\web\.env.example apps\web\.env.local
copy apps\mobile\.env.example apps\mobile\.env.local
```
Değerleri TL'den al. `SUPABASE_SECRET_KEY` yerelde gerekmez, boş bırak.

## CI
CI'da gerçek anahtar yoktur. Build bir değişken isterse workflow'a sahte public değer verilir (`.github/workflows/ci.yml` içindeki not).

## Kontrol
Gizli anahtarın istemci koduna girmediğini doğrulamak için:
```bash
grep -rn "SUPABASE_SECRET_KEY" apps packages --exclude-dir=node_modules
```
Sonuç yalnızca `.env.example` ve sunucuda çalışan (`server-only`) dosyalarda çıkmalı; `apps/mobile` altında hiç çıkmamalı.
