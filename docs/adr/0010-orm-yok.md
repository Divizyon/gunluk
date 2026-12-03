# ADR-0010: ORM yok: `supabase-js` ve üretilen tipler

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Tech Lead'ler ve DevOps (26 Kasım ortak altyapı kararı)

## Bağlam

Web ve mobil doğrudan Supabase'e bağlanıyor ([ADR-0003](0003-ayri-backend-yok.md)). Veri erişiminde tip güvenliği isteniyor; özellikle yapay zekâ ile üretilen kodda şema hataları derleme sırasında yakalanmalı.

## Seçenekler

- **Prisma ya da Drizzle (ORM):** tabloları koddaki nesnelere eşler. `supabase-js` ve üretilen tipler yeterli olduğu için elendi.
- **`supabase-js` + veritabanından üretilen TypeScript tipleri:** tek şema kaynağı veritabanıdır.

## Karar

**ORM kullanılmaz.** Veriye `supabase-js` ve veritabanından üretilen tiplerle erişilir.

## Sonuç

- Şemanın tek kaynağı veritabanıdır; web ve mobil aynı tipleri kullanır.
- Şema değişince tipler yeniden üretilir ve uyumsuz kod derlemede hata verir.
- Sorgular `supabase-js` ile yazılır.
