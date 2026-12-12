# ADR-0002: Mobil: React Native + Expo, native (PWA yok)

- **Durum:** kabul edildi
- **Tarih:** 2026-11-26
- **Karar sahibi:** Günlük Tech Lead'leri (26 Kasım ortak altyapı kararı)

## Bağlam

Katılımcılar günlük kaydı telefondan bırakır ve görsel ekler. Web panel Next.js ile (TypeScript, React) yazılıyor; mobilin web ile aynı dili ve aynı veri katmanını kullanabilmesi isteniyor. Ekibin bu teknolojilerdeki seviyesi teyit edilecek.

## Seçenekler

- **React Native (TypeScript):** web ile aynı dil, `supabase-js` ve üretilen tipler ortak, kamera ve galeri için hazır modüller var.
- **Flutter:** iyi bir araç, ama Dart ayrı bir dil. Tek dil ilkesi bozulur, ekip iki dil öğrenmek zorunda kalır.
- **PWA:** native uygulama değil. Karar native uygulama yönünde.

## Karar

Mobil uygulama **React Native** (TypeScript) ile **native** yazılır. **Expo** geliştirme ve deneme aracı, **EAS** bulutta derleme servisidir. Expo ve EAS teknoloji değil, araçtır. PWA yapılmaz.

## Sonuç

- Tek kodla iOS ve Android. Web ve mobil aynı dili ve aynı tipleri paylaşır.
- Derleme EAS ile bulutta yapılır; ekip bilgisayarlarına Android ya da iOS derleme ortamı kurmak zorunlu değil.
- Expo Go ile denenen uygulama yayındaki uygulamadan farklı davranabilir. Kritik akışlar gerekirse development build ile denenir.
- EAS build'ini Günlük Tech Lead'leri tetikler (ayrıntı: [ADR-0009](0009-vercel-ve-eas.md)).
