---
name: adr-yaz
description: Mimari bir karar için docs/adr/ altına yeni ADR yazar. Kullanıcı "ADR yaz", "bu kararı kaydet" dediğinde ya da sonradan değiştirmesi pahalı bir teknik karar (veritabanı, framework, servis, mimari sınır) konuşulduğunda kullan.
argument-hint: "[karar başlığı]"
---

# ADR yaz

Architecture Decision Record: sonradan değiştirmesi pahalı bir kararın kısa kaydı. Amaç, "neden böyle yapıldı" sorusunun cevabını kalıcı kılmak.

## Adımlar
1. `docs/adr/` klasörünü listele. En büyük numarayı bul, yeni ADR'ye bir sonrakini ver (4 hane, ör. `0013`). Aynı numara iki kez kullanılmaz.
2. Kullanıcıdan eksik bilgiyi iste. Uydurma: bağlam, değerlendirilen seçenekler, elenen seçeneklerin neden elendiği ve kararın sahibi bilinmiyorsa sor.
3. `docs/adr/sablon.md` dosyasını oku ve `docs/adr/NNNN-kisa-baslik.md` adıyla kopyala (dosya adında küçük harf, Türkçe karakter yok, `-` ile ayrılmış). Şablonun başlıklarını ve biçimini değiştirme, yalnızca doldur. Şablonu bu skill'e kopyalama; tek kaynak `sablon.md`.
4. `docs/adr/README.md` tablosuna yeni satırı, mevcut satırlarla aynı sütun ve biçimde ekle.
5. Karar eski bir ADR'nin yerini alıyorsa eskisini silme: eskisinin durumunu "yerine yenisi geçti (ADR-NNNN)" yap, yenisinden eskisine link ver.

## Kurallar
- Kısa yaz: bir ADR bir sayfayı geçmez.
- "Seçenekler" bölümünde yalnızca seçileni değil, elenen seçenekleri de neden elendikleriyle yaz. Elenen seçenek bilinmiyorsa uydurma; kullanıcıya sor ya da açıkça "teyit edilecek" yaz ve bunu kullanıcıya söyle.
- Kararın gerekçesini yaz, nasıl uygulanacağını değil; uygulama ayrıntısı README'ye ya da koda aittir.
- Bitince dosya yolunu ve dizine eklenen satırı kullanıcıya göster. Commit atma.
