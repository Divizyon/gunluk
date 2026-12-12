# ADR-0012: Şemalar ve migration'lar `divizyon-veri`'de

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Tech Lead'ler ve DevOps (26 Kasım ortak altyapı kararı)

## Bağlam

Dört squad tek Supabase projesinde, her biri kendi şemasında çalışıyor ([ADR-0008](0008-supabase.md)). Ortak `users` şeması hepsinin kimlik ve rol kaynağı. Dört squad aynı `dev` veritabanını kullandığı için başka bir squad'ın şema değişikliği bizim kodu kırabilir.

## Seçenekler

- **Ortak `divizyon-veri` reposu:** şema, RLS, migration ve sentetik seed tek yerde, PR ile. Seçilen seçenek.
- **Her squad migration'ı kendi reposunda tutar:** elendi. Dört squad aynı veritabanını paylaştığı için migration'lar ortak DB'de çakışır.
- **Supabase panelinden elle değişiklik:** elendi. Değişikliğin kaydı kalmaz ve geri alınamaz.

## Karar

Veritabanı şeması, RLS politikaları, migration'lar ve sentetik seed verisi **yalnızca ortak `divizyon-veri` reposunda** tutulur ve PR ile değişir. Ürün repolarında (Günlük dahil) şema, RLS ya da migration değişikliği yapılmaz.

## Sonuç

- Ortak katman ekibi (her squad'dan bir kişi) repoyu ve Supabase projelerini yönetir. Günlük'ün temsilcisi henüz belirlenmedi.
- Merge sonrası migration `dev` veritabanına otomatik uygulanır. `demo` veritabanına program ekibinin onayıyla çıkar.
- Şema değişince tipler yeniden üretilir ([ADR-0010](0010-orm-yok.md)).
- Günlük'te bir tabloya ya da RLS kuralına ihtiyaç varsa `divizyon-veri`'de PR açılır; Günlük reposunda yapılmaz.
- Program İzleme'ye veri yalnızca `pizle_gunluk_v1` görünümüyle verilir; alanları ADR-0004'te 2 Aralık'ta netleşecek.
