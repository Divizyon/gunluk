# ADR-0008: Veri, giriş ve dosya için Supabase

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Tech Lead'ler ve DevOps (26 Kasım ortak altyapı kararı)

## Bağlam

Dört squad (Günlük, 360° Değerlendirme, Marketplace, Program İzleme) aynı katılımcı, ekip ve sprint verisini kullanıyor. Veri ilişkisel: katılımcı, ekip, sprint, kayıt, talep birbirine bağlı ve panelde ekip, kişi ve gün kırılımlı arama gerekiyor. Üç ürün aynı hesapla giriş yapacak.

## Seçenekler

- **Supabase:** PostgreSQL, Auth, Storage ve Edge Functions bir arada, RLS ile satır bazlı yetki.
- **Neon:** serverless Postgres. Giriş ve dosya için ayrı servisler gerekir.
- **Kendi giriş sunucusu (SSO, Better Auth) ve ayrı depolama:** giriş servisi yazmak en büyük güvenlik riski; ekibin süresi buna yetmez.

## Karar

Dört ürün **tek Supabase projesinde** çalışır, her ürün **kendi şemasında** (`users`, `gunluk`, `deg360`, `marketplace`, `program_izleme`). İki ortam vardır: `dev` ve `demo`. Giriş için **Supabase Auth** kullanılır: ortak hesap, her ürünün kendi giriş ekranı. Dosyalar Supabase Storage'da **özel bucket**'ta tutulur ve yalnızca imzalı URL ile açılır.

## Sonuç

- Giriş servisi, dosya deposu ve veritabanı tek yerden gelir; ayrı servis kurulmaz.
- Ortak `users` şeması dört ürünün kimlik ve rol kaynağıdır; her ürün yalnızca kendi şemasına yazar.
- Program İzleme yalnızca `pizle_*_v1` görünümlerini okur; Günlük tablolarını değiştirmek onu bozmaz.
- Dört squad aynı projeyi paylaştığı için kota ve `dev` veritabanı ortaktır. Şema değişikliği [ADR-0012](0012-semalar-divizyon-veride.md)'deki akışla yapılır.
- Secret key RLS'i aşar; yalnızca Vercel ortam değişkenlerinde ve GitHub Secrets'ta durur, geliştiriciye verilmez.
- Giriş yöntemi (e-posta ve şifre, e-posta kodu ya da Google) ve özel SMTP sağlayıcısı (Resend ya da Brevo) henüz netleşmedi.
