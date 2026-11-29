# CLAUDE.md

Ortak kurallar, komutlar ve "yapma" listesi AGENTS.md'de; burada tekrar edilmez:

@AGENTS.md

## Claude'a özel
- İşe başlamadan önce ClickUp task'ını, kabul kriterlerini ve ilgili ADR'yi oku. Kabul kriterleri bitti tanımıdır.
- Bir uygulamanın içinde çalışırken o klasörün `AGENTS.md`'sini de oku (`apps/web`, `apps/mobile`): Next.js ve Expo sürümleri eğitim verindekinden yeni; API'leri ezberden yazma.
- İzinler `.claude/settings.json`'da: lint, typecheck, test ve build sormadan çalışır; `.env` okumak, `main`/`dev`'e push ve force push yasak; commit ve push öncesi sorulur. Kişisel ayarlar `.claude/settings.local.json`'da kalır.
- Tekrar eden işler için `.claude/skills/`: `/adr-yaz`, `/sema-degisikligi`, `/pr-inceleme`.
- Commit ve PR'ı kullanıcı istemeden açma. İş bitince ne değiştiğini ve hangi komutla doğruladığını yaz.
- PR açıklamasında Claude'un hangi kısmı yaptığını belirt.
