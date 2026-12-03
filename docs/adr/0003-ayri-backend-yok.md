# ADR-0003: Ayrı backend yok: Next.js sunucu kodu ve Edge Functions

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Günlük Tech Lead'leri (26 Kasım ortak altyapı kararı)

## Bağlam

Süre kısa ve ekip küçük. Mobil ve web aynı veriye erişecek. Ayrı bir API yazmak her işi iki kez yapmayı ve bir servis daha işletmeyi gerektirir. Supabase veritabanı, giriş ve dosya depolamayı hazır sağlıyor.

## Seçenekler

- **NestJS API + Render + Docker:** tam kontrol, ama her iş iki kez yazılır, ayrı bir servis ve dağıtım düzeni gerekir.
- **Yalnızca Next.js route handler:** web için yeterli, ama mobil yine doğrudan Supabase'e bağlanacağı için tek bir kapı olmaz.
- **Ayrı backend yok:** mobil ve web doğrudan Supabase'e bağlanır, yetkiyi veritabanındaki RLS korur.

## Karar

**Ayrı backend yazılmaz.** Mobil ve web `supabase-js` ile doğrudan Supabase'e bağlanır. Yetkiyi RLS korur. Gizli anahtar gerektiren işler Next.js sunucu kodunda (`server-only`) ya da Supabase Edge Function'da yapılır.

## Sonuç

- Yazılacak ve işletilecek parça azalır, sunucu yönetimi yoktur.
- Web ve mobil aynı RLS kuralına tabidir.
- İş kurallarının bir kısmı RLS politikalarına ve SQL'e taşınır. Ekibin RLS öğrenmesi gerekir; her RLS değişikliği Tech Lead incelemesinden geçer.
- Zamanlanmış ve karmaşık işler (örneğin 5 gün yanıtsız talebi kapatma) Edge Function'a gider.
- İstemcide yalnızca publishable key bulunur; secret key yalnızca sunucuda durur.
