---
name: adr-yaz
description: Mimari bir karar için docs/adr/ altına yeni ADR yazar. Kullanıcı "ADR yaz", "bu kararı kaydet" dediğinde ya da sonradan değiştirmesi pahalı bir teknik karar (veritabanı, framework, servis, mimari sınır) konuşulduğunda kullan.
argument-hint: "[karar başlığı]"
---

# ADR yaz

Architecture Decision Record: sonradan değiştirmesi pahalı bir kararın kısa kaydı. Amaç, "neden böyle yapıldı" sorusunun cevabını kalıcı kılmak.

## Adımlar
1. `docs/adr/` klasörünü listele. En büyük numarayı bul, yeni ADR'ye bir sonrakini ver (4 hane: `0008`). Aynı numara iki kez kullanılmaz.
2. Kullanıcıdan eksik bilgiyi iste. Uydurma: bağlam, değerlendirilen seçenekler ve kararın sahibi bilinmiyorsa sor.
3. Dosyayı `docs/adr/NNNN-kisa-baslik.md` adıyla aşağıdaki şablonla yaz (dosya adında küçük harf, Türkçe karakter yok, `-` ile ayrılmış).
4. Varsa `docs/adr/README.md` dizinine yeni satırı ekle.
5. Karar eski bir ADR'nin yerini alıyorsa eskisini silme: eskisinin durumunu "yerine ADR-NNNN geçti" yap, yenisinden eskisine link ver.

## Şablon
```markdown
# ADR-NNNN: Karar başlığı

- Durum: önerildi | kabul edildi | reddedildi | yerine ADR-XXXX geçti
- Tarih: YYYY-AA-GG
- Sahibi: …

## Bağlam
Hangi sorunu çözüyoruz? Kısıtlar neler?

## Seçenekler
- **Seçenek A:** artısı, eksisi
- **Seçenek B:** artısı, eksisi

## Karar
Ne yapmaya karar verdik?

## Sonuçlar
Neyi kolaylaştırıyor, neyi zorlaştırıyor? Karar değişirse kim günceller?
```

## Kurallar
- Kısa yaz: bir ADR bir sayfayı geçmez.
- Kararın gerekçesini yaz, nasıl uygulanacağını değil; uygulama ayrıntısı README'ye ya da koda aittir.
- Bitince dosya yolunu ve dizine eklenen satırı kullanıcıya göster. Commit atma.
