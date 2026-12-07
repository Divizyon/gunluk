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

export type RequestsAccess = { status: "allowed"; userId: string } | { status: "denied" };

// Talep ekranlarına (talep kutusu GNL-3.6-T2, talep detayı GNL-3.7-T1) kim girebilir?
// İnceleme isteği (#72): yalnız sorumlu grup üyeleri ya da gunluk / requests_all / read izni olan (Program ekibi,
// Direktörlük; divizyon-veri 20261209281650_gunluk_talep_izinleri_yonetim.sql). Grup üyeliği gunluk.group_members'tan;
// RLS kişiye yalnız kendi üyelik satırlarını döndürür. Diğerleri erişim yok sayfası görür.
// Asıl koruma RLS'tedir (gunluk.can_see_request); bu kontrol yalnızca doğru ekranı göstermek içindir.
export const checkRequestsAccess = cache(async (): Promise<RequestsAccess> => {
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

  const [permissionResult, membershipResult] = await Promise.all([
    supabase.schema("ortak").rpc("has_permission", {
      p_app: "gunluk",
      p_resource: "requests_all",
      p_action: "read",
    }),
    supabase.schema("gunluk").from("group_members").select("group_id").eq("user_id", user.id).limit(1),
  ]);

  if (permissionResult.error) {
    console.error("Panel: yetki kontrolü başarısız", permissionResult.error);
    throw new Error("Yetki kontrolü yapılamadı.");
  }
  if (membershipResult.error) {
    console.error("Panel: grup üyeliği okunamadı", membershipResult.error);
    throw new Error("Yetki kontrolü yapılamadı.");
  }

  const hasAllRequests = permissionResult.data === true;
  const isGroupMember = (membershipResult.data ?? []).length > 0;

  return hasAllRequests || isGroupMember ? { status: "allowed", userId: user.id } : { status: "denied" };
});
