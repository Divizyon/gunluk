# ADR-0009: Yayın: web için Vercel, mobil için EAS

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Tech Lead'ler ve DevOps (26 Kasım ortak altyapı kararı)

## Bağlam

Kendi sunucumuz yok ve işletmek istemiyoruz. Web panelin her değişiklikte önizlenebilmesi, `main`'in demoya otomatik çıkması gerekiyor. Mobil uygulamanın bulutta derlenip ekibe dağıtılması gerekiyor.

## Seçenekler

- **Vercel (web) + EAS (mobil):** Next.js için doğal platform, her PR'a önizleme; Expo için bulut derleme.
- **Render ya da kendi sunucu:** ayrı backend olmadığı için gerek kalmadı ([ADR-0003](0003-ayri-backend-yok.md)); bakım yükü getirir.
- **Docker ile deploy:** Vercel ve Supabase kullanıldığı için gereksiz.

## Karar

Web panel (Next.js) **Vercel**'de yayınlanır. Mobil uygulama **EAS** ile bulutta derlenir ve dağıtılır. Dört proje tek Vercel takımındadır.

## Sonuç

- Her PR için otomatik önizleme linki oluşur; geliştirici Vercel'e girmeden PR'dan bakar.
- `dev` dalı test ortamına, `main` dalı demo ortamına çıkar.
- Vercel takımının ve EAS hesabının sahibi program ekibidir. Tech Lead ve DevOps Vercel'de görüntüleyici yetkisindedir. EAS build'ini Günlük Tech Lead'leri tetikler.
- Platform kotaları ortaktır; dört squad aynı hesabı kullanır.
