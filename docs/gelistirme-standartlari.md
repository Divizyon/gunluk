# Geliştirme Standartları

Bu belge, Günlük reposunda kodun nasıl yazılıp nasıl birleştirildiğini anlatır: dallar, PR'lar ve repoda açık olan kurallar. Takıldığında önce sondaki **Sorun giderme** bölümüne bak.

Sorumlu: DevOps (Kerem Şahin). Kurallarda bir değişiklik gerekiyorsa DevOps'a yaz.

## 1. Branch modeli

```
feature/CU-xxx  ──(PR, squash)──▶  dev  ──(release PR, merge commit)──▶  main
   senin dalın                    test ortamı                          demo
```

| Dal | Ne için | Nereye çıkar | Kim birleştirir |
|---|---|---|---|
| `feature/CU-...` | Tek bir ClickUp task'ı üzerinde çalışmak | Lokal + PR önizlemesi (dev Supabase) | — |
| `dev` | Biten işlerin bir arada test edildiği yer | Test ortamı (dev Supabase) | PR'ı açan, onay aldıktan sonra |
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
5. **Onay al.** En az 1 kişinin onayı gerekir; açılan tüm yorumlar çözülmüş olmalı.
6. **Squash and merge** ile birleştir. Dalın otomatik silinir.
7. **Release:** Tech Lead belli aralıklarla `dev` → `main` PR'ı açar ve **Create a merge commit** ile birleştirir. Demo böyle güncellenir.

## 3. Dal adı kuralı

Repoda yalnızca şu adlarla dal açılabilir:

| İzinli | Örnek |
|---|---|
| `feature/CU-<clickup-id>-<kisa-aciklama>` | `feature/CU-z8r3fe7zu5-temel-dosyalar` |
| `main`, `dev` | (zaten var) |
| `dependabot/...` | (Dependabot açar) |

Açıklama kısmında küçük harf, Türkçe karakter yok, kelimeler arasında `-` kullan. ClickUp ID'si dalı task'a bağlar; ID'siz dal açılamaz.

## 4. Repoda açık kurallar

Bu kurallar GitHub'da **ruleset** olarak tanımlıdır ve admin'ler dahil **herkes için** geçerlidir.

| Kural | `dev` | `main` | Neden |
|---|---|---|---|
| Doğrudan push yok, PR zorunlu | ✔ | ✔ | Her değişikliği en az bir kişi görsün |
| En az 1 onay | ✔ | ✔ | Aynı nedenle; kendi PR'ını onaylayamazsın |
| Onaydan sonra push gelirse onay düşer | ✔ | ✔ | Onaylanan kod değiştiyse yeniden bakılmalı |
| Yorumlar çözülmeden birleşmez | ✔ | ✔ | Açık soru kalmasın |
| Birleştirme yöntemi | yalnızca **squash** | yalnızca **merge commit** | Aşağıda |
| Dal silinemez, force push yok | ✔ | ✔ | Geçmiş kaybolmasın |

**Neden iki farklı birleştirme yöntemi?**
- `dev`'e **squash**: Dalındaki 15 küçük commit `dev`'e tek bir commit olarak girer. `dev`'in geçmişinde her commit bir ClickUp task'ına karşılık gelir.
- `main`'e **merge commit**: `dev` ile `main` aynı geçmişi paylaşmaya devam eder. Burada squash kullanılsaydı iki dalın geçmişi ayrılır ve her release'te çakışma çıkardı.

**Güvenlik:** Repo herkese açıktır (public). GitHub, koda yanlışlıkla konmuş bir anahtarı ya da şifreyi **push sırasında yakalar ve reddeder** (push protection). Anahtarlar her zaman `.env.local` dosyasına konur; bu dosya git'e girmez.

**Yakında eklenecek:** CI (lint, tip kontrolü, test) kurulunca PR'ların birleşmesi için CI'ın geçmesi şart olacak. CODEOWNERS eklenince ilgili alanın sahibinin onayı istenecek.

## 5. Sorun giderme

### "Dalımı push edemiyorum": `GH013: Repository rule violations` / `Cannot create ref`
**Neden:** Dal adı kurala uymuyor (örnek: `deneme`, `ahmet-calisma`, `feature/login`).
**Çözüm:** Dalı doğru adla yeniden adlandır, sonra push et:
```bash
git branch -m feature/CU-<clickup-id>-kisa-aciklama
git push -u origin feature/CU-<clickup-id>-kisa-aciklama
```

### "PR'ım BLOCKED, Merge düğmesi gri"
**Neden:** Henüz onay yok, onaydan sonra yeni commit attın (onay düştü) ya da çözülmemiş yorum var.
**Çözüm:** PR sayfasının altındaki kutu neyin eksik olduğunu yazar. Birinden onay iste, yorumları "Resolve conversation" ile kapat. Kendi PR'ını onaylayamazsın; bu bir hata değil.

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
