import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseAyarlari } from "./ayarlar";

// Süresi dolan oturumu sayfa render edilmeden önce yeniler ve yeni çerezi yanıta yazar.
// Sunucu bileşenleri çerez yazamadığı için bu adım gerekli.
// Burada yetki kontrolü yapılmaz; o iş sayfadaki veri erişim katmanında (lib/panel-yetkisi.ts).
export async function oturumuYenile(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = supabaseAyarlari();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // Oturum çerezi içeren yanıt önbelleğe alınmasın (Cache-Control vb.)
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Oturumu yükler, gerekiyorsa yeniler. Kimlik doğrulaması değildir.
  await supabase.auth.getClaims();

  return response;
}
