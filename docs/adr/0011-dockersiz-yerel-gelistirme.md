# ADR-0011: Docker'suz yerel geliştirme

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Tech Lead'ler ve DevOps (26 Kasım ortak altyapı kararı)

## Bağlam

Kendi sunucumuz yok ve uygulama Vercel ile Supabase'te çalışıyor ([ADR-0008](0008-supabase.md), [ADR-0009](0009-vercel-ve-eas.md)). Dört squad aynı Supabase projesini kullanıyor. Yerel geliştirmenin nasıl yapılacağına karar verilmesi gerekiyordu.

## Seçenekler

- **Docker ile çalıştırma:** elendi; deploy Vercel ve Supabase'te olduğu için gerek yok.
- **Docker'sız, ortak `dev` Supabase projesi:** Node ve npm yeterli; geliştirici `dev` projesine publishable key ile bağlanır.

## Karar

Yerel geliştirme **Docker olmadan** yapılır: Node 26 LTS (`.nvmrc`) ve npm ile `npm ci`. Geliştirici ortak `dev` Supabase projesine publishable key ile bağlanır; yerel veritabanı çalıştırılmaz.

## Sonuç

- Kurulum kısadır: `nvm use`, `npm ci`, `.env.local` dosyasına `dev` publishable key'i yazmak.
- Geliştiriciye secret key verilmez; `dev` projesine yalnızca publishable key ile erişir.
- `dev` veritabanı dört squad için ortaktır; birinin şema değişikliği diğerlerini etkileyebilir. Şema yalnızca [ADR-0012](0012-semalar-divizyon-veride.md)'deki akışla değişir.
- `dev` veritabanında yalnızca sentetik veri bulunur; gerçek kişi verisi kullanılmaz.
