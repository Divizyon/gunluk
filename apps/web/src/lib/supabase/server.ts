import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAyarlari } from "./ayarlar";

// Sunucu bileşenleri, Server Function'lar ve Route Handler'lar için Supabase istemcisi.
// Her istekte yeni istemci oluşturulur; istekler arasında paylaşılmaz.
export async function createClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = supabaseAyarlari();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Sunucu bileşeninde çerez yazılamaz; bu beklenen bir durum.
          // Yenilenen oturumu proxy (src/proxy.ts) çereze yazar.
        }
      },
    },
  });
}
