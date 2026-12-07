import "server-only";

import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Giriş sayfası GNL 40. task'ta yapılıyor; adres o task'la ortak.
export const LOGIN_PATH = "/login";

export type RecordsAccess = { status: "allowed"; userId: string } | { status: "denied" };

// Kayıtlar ekranına kim girebilir? (GNL-3.1-T1, AC1)
// Rol adına değil ekrana özel izne bakılır: gunluk / panel_records / read. PO kararı (7 Aralık):
// ekran Program ekibine ve mentora açık (mentor GNL-3.3-T1'de eklenir); Direktörlük kişi bazlı veri
// görmez, yalnızca toplu ekranları (GNL-3.5) görür.
// entries_all_read kullanılmaz: o izin kaydı okuma izni ve programdaki her role verildi
// (divizyon-veri, 20261209281410_gunluk_entry_read_permissions.sql).
// Asıl koruma RLS'tedir; bu kontrol yalnızca doğru ekranı göstermek içindir.
export const checkRecordsAccess = cache(async (): Promise<RecordsAccess> => {
  const supabase = await createClient();

  // Kimlik Supabase Auth'a doğrulatılır (getUser); çerezdeki oturuma güvenilmez.
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (!user) {
    if (userError && !isAuthSessionMissingError(userError)) {
      console.error("Panel: kullanıcı doğrulanamadı", userError);
    }
    redirect(LOGIN_PATH);
  }

  const { data: hasPermission, error: permissionError } = await supabase
    .schema("ortak")
    .rpc("has_permission", {
      p_app: "gunluk",
      p_resource: "panel_records",
      p_action: "read",
    });

  if (permissionError) {
    console.error("Panel: yetki kontrolü başarısız", permissionError);
    throw new Error("Yetki kontrolü yapılamadı.");
  }

  return hasPermission === true ? { status: "allowed", userId: user.id } : { status: "denied" };
});

export type PanelUser = { userId: string };

// Oturum açan kişiyi Supabase Auth'a doğrulatır (getUser); oturum yoksa giriş sayfasına gönderir.
// Talep kutusu (GNL-3.6-T2) bunu kullanır: hangi taleplerin görüneceğine RLS (gunluk.can_see_request) karar verir,
// burada ayrı bir yetki kontrolü yapılmaz. Kullanıcı kimliği "Benim alanım" sekmesi için gerekir.
export const requirePanelUser = cache(async (): Promise<PanelUser> => {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (!user) {
    if (error && !isAuthSessionMissingError(error)) {
      console.error("Panel: kullanıcı doğrulanamadı", error);
    }
    redirect(LOGIN_PATH);
  }

  return { userId: user.id };
});
