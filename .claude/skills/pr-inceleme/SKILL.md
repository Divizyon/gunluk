---
name: pr-inceleme
description: Bir PR'ı ya da dalı Günlük reposunun kurallarına göre kontrol listesiyle inceler. Kullanıcı "PR'ı incele", "review yap", "merge etmeden kontrol et" dediğinde ya da bir PR numarası/dal adı verip görüş istediğinde kullan.
argument-hint: "[PR numarası ya da dal adı]"
allowed-tools: Bash(git diff *) Bash(git log *) Bash(gh pr view *) Bash(gh pr diff *)
---

# PR inceleme

Tech Lead'in onay vermeden önce baktığı kontrol listesi. İnceleme yalnızca okur: kod değiştirme, onay verme, merge etme, PR'a yorum gönderme. Bulguları kullanıcıya yaz; ne yapacağına o karar verir.

Kuralların kaynağı `CONTRIBUTING.md` ve `docs/gelistirme-standartlari.md`. İncelemeye başlamadan ikisini oku; bu liste onlarla çelişirse belgeler geçerlidir ve çelişkiyi kullanıcıya söyle.

## Adımlar
1. Değişikliği al: PR numarası verildiyse `gh pr view <no>` ve `gh pr diff <no>`; dal adı verildiyse `git diff dev...<dal>` ve `git log dev..<dal> --oneline`.
2. Aşağıdaki listeyi sırayla uygula. Her madde için ✅, ⚠️ ya da ❌ ver; ⚠️ ve ❌ için dosya ve satırı göster.
3. Sonunda tek satır özet: "Onaya hazır", "Küçük düzeltmeyle hazır" ya da "Değişiklik gerekli".

## Kontrol listesi

**Akış**
- Dal adı `feature/CU-<clickup-id>-<kisa-aciklama>` biçiminde mi?
- PR hedefi `dev` mi? (`main`'e yalnızca Tech Lead release PR'ı açar)
- Başlık `CU-<id> · Ne yapıldı` biçiminde, açıklamada ClickUp linki ve nasıl test edildiği var mı?
- Açıklamanın sonunda "Araç kullanımı" satırı var mı?
- Mevcut bir dosya GitHub'da "Upload files" ile üzerine yazılmış mı? (Commit mesajı "Add files via upload" ve dosyanın neredeyse tamamı değişmiş görünüyorsa silinen içeriği kontrol et.)
- PR tek bir task'ı mı kapsıyor? Alakasız değişiklik var mı?
- PR ~400 satırı geçiyor mu (`package-lock.json` ve üretilen dosyalar hariç)? Geçiyorsa bölünmesini öner.
- Yeni paket eklendiyse açıklamada gerekçesi var mı?
- CI yeşil mi? (lint, typecheck, build, test)

**Güvenlik (OWASP Top 10:2025, bu projeye göre)**
- *Erişim kontrolü (A01):* Yetki arayüzde gizlemeyle mi sağlanmış? Asıl koruma RLS'te olmalı. Direktörlüğe kişi bazlı veri gösteriliyor mu? Sunucu kodu kullanıcıdan gelen bir adrese istek atıyor mu (SSRF)?
- *Yanlış yapılandırma:* Bucket herkese açık mı yapılmış, görsel imzalı URL dışında açılıyor mu? Supabase, Vercel ya da Next.js ayarı gevşetilmiş mi?
- *Tedarik zinciri:* Gereksiz ya da az bilinen bir bağımlılık eklenmiş mi? `package-lock.json` elle mi değiştirilmiş?
- *Gizli bilgi:* Diff'te anahtar, şifre, token, `.env` dosyası ya da gerçek kişi verisi var mı? Secret key istemciye (mobil, tarayıcı, `NEXT_PUBLIC_`/`EXPO_PUBLIC_`) girmiş mi?
- *Injection:* `dangerouslySetInnerHTML` ya da kullanıcı girdisinin `rpc`/SQL içine doğrudan konması var mı?
- *Kimlik doğrulama (A07):* Web'de yetki kontrolünde `getSession()` mi kullanılmış (`getUser()` olmalı)? Oturum ya da token güvensiz bir yerde mi saklanıyor?
- *Hata yönetimi (A10):* Hata mesajı kullanıcıya iç ayrıntı sızdırıyor mu? Hata sessizce yutuluyor mu?

**Mimari**
- `apps/mobile` ile `apps/web` birbirini import ediyor mu? Ortak kod `packages/` altında olmalı.
- ORM ya da ayrı bir backend/API katmanı eklenmiş mi?
- Bu repoda SQL, migration ya da RLS değişikliği var mı? Olmamalı; `divizyon-veri`'de PR açılır.
- `ios/` ya da `android/` klasörü eklenmiş mi?
- Yeni bağımlılık doğru workspace'e mi eklenmiş? Mobil paket `npx expo install` ile mi gelmiş?

**Kod**
- `any`, kullanılmayan kod, `console.log` kalmış mı?
- İsimlendirme: bileşen dosyası `PascalCase.tsx`, diğerleri `kebab-case.ts`.
- Davranış değiştiyse test ya da en azından elle test adımı yazılmış mı?
- Kurulum ya da komut değiştiyse README ve AGENTS.md güncellenmiş mi?
