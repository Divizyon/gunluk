# Geliştirme Standartları

Bu belge, Günlük reposunda kodun nasıl yazılıp nasıl birleştirildiğini anlatır: dallar, commit mesajları, PR'lar ve repoda açık olan kurallar. Takıldığında önce sondaki **Sorun giderme** bölümüne bak.

Sorumlu: DevOps (Kerem Şahin). Kurallarda bir değişiklik gerekiyorsa DevOps'a yaz.

## 1. Branch modeli

```
feature/CU-xxx  ──(PR, squash)──▶  dev  ──(release PR, merge commit)──▶  main
   senin dalın                    test ortamı                          demo
```

| Dal | Ne için | Nereye çıkar | Kim birleştirir |
|---|---|---|---|
| `feature/CU-...` | Bir ClickUp task'ı (ya da birbirine bağlı birkaç task) üzerinde çalışmak | Lokal + PR önizlemesi (ortak Supabase) | — |
| `dev` | Biten işlerin bir arada test edildiği yer | Test ortamı (ortak Supabase) | Tech Lead (yoksa DevOps), onay ve yeşil CI'dan sonra |
| `main` | Program ekibinin gördüğü demo | Demo (Vercel) | Tech Lead |

`dev` reponun **varsayılan dalıdır**: repoyu klonladığında ve PR açtığında GitHub otomatik olarak `dev`'i seçer. `main`'e doğrudan PR açma.

## 2. Bir işin baştan sona akışı

1. **ClickUp'ta task'ı al.** Task ID'sini not et (örnek: `CU-z8r3fe7zu5`).
2. **`dev`'den dal aç:**
   ```bash
   git switch dev
   git pull
   git switch -c feature/CU-z8r3fe7zu5-kisa-aciklama
   ```
3. **Çalış, commit at, push et.** Küçük ve sık commit atabilirsin; birleşirken hepsi tek commit olacak.
   ```bash
   git push -u origin feature/CU-z8r3fe7zu5-kisa-aciklama
   ```
4. **`dev`'e PR aç.** Başlık: `CU-z8r3fe7zu5 · Ne yapıldı`. Açıklamaya ClickUp linkini ve nasıl test ettiğini yaz.

   **Bir PR'da kaç task?** Birbirine bağlı task'lar (örneğin aynı ekranın parçaları) aynı dalda commit'lenip **tek PR** ile gönderilebilir. O zaman açıklamaya PR'daki her task'ın ClickUp linkini yaz ve her commit mesajının başına ilgili task'ın ID'sini koy. Bağlı olmayan bir task'a geçerken önce elindeki işi PR'a gönder; bağımsız işler ayrı PR'a gider.
5. **CI'ı bekle.** PR açılınca CI kendiliğinden çalışır (lint, tip kontrolü, build, test). Kırmızıysa düzelt ve yeniden push et.
6. **Onay al.** Tech Lead'ler (CODEOWNERS) inceleyici olarak otomatik eklenir; en az birinin onayı gerekir. Açılan tüm yorumlar çözülmüş olmalı.
7. **Birleştirme:** Tech Lead **Squash and merge** ile birleştirir; Tech Lead olmadığında DevOps birleştirir. Kendi PR'ını birleştirmezsin. Dalın otomatik silinir.
8. **Release:** Tech Lead belli aralıklarla `dev` → `main` PR'ı açar ve **Create a merge commit** ile birleştirir. Demo böyle güncellenir.

## 3. Dal adı kuralı

Repoda yalnızca şu adlarla dal açılabilir:

| İzinli | Örnek |
|---|---|
| `feature/CU-<clickup-id>-<kisa-aciklama>` | `feature/CU-z8r3fe7zu5-temel-dosyalar` |
| `main`, `dev` | (zaten var) |
| `dependabot/...` | (Dependabot açar) |

Açıklama kısmında küçük harf, Türkçe karakter yok, kelimeler arasında `-` kullan. ClickUp ID'si dalı task'a bağlar; ID'siz dal açılamaz.

## 4. Commit mesajı

Biçim: **`CU-<id> · Ne yapıldı`**. Dil Türkçe; mesaj neyin değiştiğini söyler.

| ✔ İyi | ✘ Kabul edilmez |
|---|---|
| `CU-z8r3fe7zuc · Ortam değişkenleri tablosu eklendi` | `update`, `son hali`, `düzeltme`, `asdf` |
| `CU-z8r3fe7zu8 · CI adım sırası düzeltildi` | `Dosya güncellendi` (ID yok, ne değiştiği belli değil) |

- Bir commit tek mantıksal değişiklik içerir. Dalında küçük ve sık commit atabilirsin.
- PR'da birden fazla task varsa her commit'in başına o commit'in task ID'sini yaz.
- Commit'e anahtar, şifre, log ya da build çıktısı girmez.

**Neden:** `dev`'e squash ile girerken PR başlığı commit başlığı olur. Aynı biçim hem dalda hem `dev`'de her değişikliği ClickUp task'ına bağlar.

## 5. PR büyüklüğü

- Bir PR tek bir işi anlatır: bir task ya da birbirine bağlı birkaç task.
- İnceleyen kişi PR'ı tek oturumda okuyabilmeli. Değişen satır sayısı **400'ü geçiyorsa** PR'ı bölmeyi düşün. `package-lock.json` ve otomatik üretilen dosyalar bu sayıya girmez.
- Bitmemiş iş için **Draft PR** aç ve erken geri bildirim iste. Hazır olunca "Ready for review" de.

**Neden:** Küçük PR daha dikkatli incelenir ve daha hızlı birleşir. Büyük PR'da hatalar gözden kaçar.

## 6. Sürüm ve etiket

Şimdilik sürüm numarası ve git etiketi (tag) **kullanılmıyor**. `main`'in her release PR'ı bir sürüm sayılır; hangi işlerin girdiği release PR'ının açıklamasında yazar.

**Neden:** Ürün henüz prototip aşamasında. Etiket, mağazaya ya da canlıya çıkışla birlikte gerekecek; o zaman bu bölüm güncellenir.

## 7. Repoda açık kurallar

Bu kurallar GitHub'da **ruleset** olarak tanımlıdır ve admin'ler dahil **herkes için** geçerlidir.

| Kural | `dev` | `main` | Neden |
|---|---|---|---|
| Doğrudan push yok, PR zorunlu | ✔ | ✔ | Her değişikliği en az bir kişi görsün |
| En az 1 onay | ✔ | ✔ | Aynı nedenle; kendi PR'ını onaylayamazsın |
| Onay Tech Lead'den (CODEOWNERS) | ✔ | ✔ | Kodun sahibi bakmadan birleşmesin |
| CI yeşil olmalı | ✔ | ✔ | Bozuk kod `dev`'e girmesin |
| Onaydan sonra push gelirse onay düşer | ✔ | ✔ | Onaylanan kod değiştiyse yeniden bakılmalı |
| Yorumlar çözülmeden birleşmez | ✔ | ✔ | Açık soru kalmasın |
| Birleştirme yöntemi | yalnızca **squash** | yalnızca **merge commit** | Aşağıda |
| Dal silinemez, force push yok | ✔ | ✔ | Geçmiş kaybolmasın |

**Neden iki farklı birleştirme yöntemi?**
- `dev`'e **squash**: Dalındaki 15 küçük commit `dev`'e tek bir commit olarak girer. `dev`'in geçmişinde her commit bir PR'a, yani bir task'a ya da birbirine bağlı birkaç task'a karşılık gelir.
- `main`'e **merge commit**: `dev` ile `main` aynı geçmişi paylaşmaya devam eder. Burada squash kullanılsaydı iki dalın geçmişi ayrılır ve her release'te çakışma çıkardı.

**Güvenlik:** Repo herkese açıktır (public). GitHub, koda yanlışlıkla konmuş bir anahtarı ya da şifreyi **push sırasında yakalar ve reddeder** (push protection). Anahtarlar her zaman `.env.local` dosyasına konur; bu dosya git'e girmez.

**CI ve CODEOWNERS:** CI'ın ne yaptığı ve ortamlar [`altyapi.md`](altyapi.md) dosyasında. Kimin onayının gerektiği `.github/CODEOWNERS` dosyasında yazılı; şu an tüm repo için Tech Lead'ler.

## 8. Sorun giderme

### "Dalımı push edemiyorum": `GH013: Repository rule violations` / `Cannot create ref`
**Neden:** Dal adı kurala uymuyor (örnek: `deneme`, `ahmet-calisma`, `feature/login`).
**Çözüm:** Dalı doğru adla yeniden adlandır, sonra push et:
```bash
git branch -m feature/CU-<clickup-id>-kisa-aciklama
git push -u origin feature/CU-<clickup-id>-kisa-aciklama
```

### "PR'ım BLOCKED, Merge düğmesi gri"
**Neden:** Şunlardan biri: CI kırmızı ya da hâlâ çalışıyor, Tech Lead onayı yok ("Review required" / "Waiting on code owner review"), onaydan sonra yeni commit attın (onay düştü) ya da çözülmemiş yorum var.
**Çözüm:** PR sayfasının altındaki kutu neyin eksik olduğunu yazar. CI kırmızıysa bir sonraki maddeye bak. Onay için Tech Lead'lere yaz, yorumları "Resolve conversation" ile kapat. Kendi PR'ını onaylayamazsın; bu bir hata değil.

### "CI kırmızı" (PR'da ❌ CI)
**Neden:** Lint, tip kontrolü, build ya da test adımlarından biri hata verdi.
**Çözüm:** PR'daki ❌ işaretinin yanındaki **Details**'e tıkla; kırmızı adım ve hata mesajı orada. Aynı kontrolü kendi bilgisayarında çalıştırıp düzelt:
```bash
npm run lint
npm run typecheck
npm run build
npm run test
```
Yerelde geçiyor ama CI'da kırmızıysa [`altyapi.md`](altyapi.md) içindeki sorun giderme bölümüne bak.

### "`main`'e / `dev`'e push edemiyorum"
**Neden:** Bu dallara doğrudan push kapalıdır.
**Çözüm:** Değişikliği bir `feature/CU-...` dalına taşı ve PR aç:
```bash
git switch -c feature/CU-<clickup-id>-kisa-aciklama
git push -u origin feature/CU-<clickup-id>-kisa-aciklama
```

### Push `403` / `Permission denied to <başka-hesap>` veriyor
**Neden:** Bilgisayarında birden fazla GitHub hesabı kayıtlı ve Git, Divizyon'a yetkisi olmayan hesabı kullanıyor.
**Çözüm:** Git'in hangi hesabı kullandığına bak:
```bash
printf "protocol=https\nhost=github.com\n\n" | git credential fill | grep username
```
Yanlış hesapsa ve GitHub CLI (`gh`) doğru hesapla girişliyse, Git'i `gh`'nin hesabını kullanacak şekilde ayarla:
```bash
gh auth setup-git
```
Olmazsa DevOps'a yaz.

### "Push reddedildi: secret detected / push protection"
**Neden:** Commit'lerinden birinde bir anahtar ya da şifre var.
**Çözüm:** Anahtarı koddan çıkar, `.env.local` dosyasına taşı. Anahtar hâlâ eski bir commit'teyse commit'i düzelt (son commit ise `git commit --amend`). Emin değilsen push'u zorlamadan DevOps'a yaz. **Anahtar bir kez GitHub'a gittiyse sızmış sayılır ve değiştirilmesi gerekir.**
