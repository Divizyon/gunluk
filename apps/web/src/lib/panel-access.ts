import "server-only";

import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Giriş sayfası GNL 40. task'ta yapılıyor; adres o task'la ortak.
export const GIRIS_YOLU = "/login";

export type KayitlarErisimi = { durum: "izinli"; kullaniciId: string } | { durum: "yetkisiz" };

// Kayıtlar ekranına kim girebilir? (GNL-3.1-T1, AC1)
// Rol adına değil izne bakılır: gunluk / entries_all_read / read. Bu izin Program ekibi ve
// Direktörlükte var (divizyon-veri, 20261208130100_gunluk_kayit_katalog_verisi.sql). Kayıtların
// RLS kuralı da aynı izne baktığı için ekran ile veri aynı kuralı izler.
// Asıl koruma RLS'tedir; bu kontrol yalnızca doğru ekranı göstermek içindir.
export const kayitlarErisiminiDenetle = cache(async (): Promise<KayitlarErisimi> => {
  const supabase = await createClient();

  // Kimlik Supabase Auth'a doğrulatılır (getUser); çerezdeki oturuma güvenilmez.
  const {
    data: { user },
    error: kullaniciHatasi,
  } = await supabase.auth.getUser();

  if (!user) {
    if (kullaniciHatasi && !isAuthSessionMissingError(kullaniciHatasi)) {
      console.error("Panel: kullanıcı doğrulanamadı", kullaniciHatasi);
    }
    redirect(GIRIS_YOLU);
  }

  const { data: izinli, error: izinHatasi } = await supabase
    .schema("ortak")
    .rpc("has_permission", {
      p_app: "gunluk",
      p_resource: "entries_all_read",
      p_action: "read",
    });

  if (izinHatasi) {
    console.error("Panel: yetki kontrolü başarısız", izinHatasi);
    throw new Error("Yetki kontrolü yapılamadı.");
  }

  return izinli === true ? { durum: "izinli", kullaniciId: user.id } : { durum: "yetkisiz" };
});
