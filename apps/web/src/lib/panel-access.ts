import "server-only";

import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Giriş sayfası GNL 40. task'ta yapılıyor; adres o task'la ortak.
export const LOGIN_PATH = "/login";

export type MentorSquad = { id: number; name: string };

/** Kayıtlar ekranında hangi kayıtların listeleneceği. */
export type RecordsScope =
  | { kind: "all" }
  /** Mentor: yalnız mentoru olduğu squad'ların kayıtları (GNL-3.3-T1). */
  | { kind: "squads"; squads: MentorSquad[] };

export type RecordsAccess =
  | { status: "allowed"; userId: string; scope: RecordsScope }
  | { status: "denied" };

// Kayıtlar ekranına kim girebilir? PO kararı (7 Aralık): ekran Program ekibine ve mentora açık;
// Direktörlük kişi bazlı veri görmez, yalnızca toplu ekranları (GNL-3.5) görür.
// 1. gunluk / panel_records / read izni olan (Program ekibi): tüm kayıtlar (GNL-3.1-T1, AC1).
//    İzin divizyon-veri, 20261211017000_gunluk_panel_records_katalog_verisi.sql'de.
// 2. İzni yoksa, ortak.squad_members'ta aktif mentor satırı olan: yalnız o squad'ların kayıtları
//    (GNL-3.3-T1, AC2). Mentor izinle değil ekip üyeliğiyle tanınır: panel_records "tüm kayıtlar"
//    demektir, mentora verilmez. Mentor-ekip eşleşmesi task gereği ortak veriden okunur;
//    ortak.is_mentor_of ile aynı tanım (member_role = 'mentor', left_on null).
// Hem izni olan hem mentor olan tüm kayıtları görür.
// entries_all_read kullanılmaz: o izin kaydı okuma izni ve programdaki her role verildi
// (divizyon-veri, 20261209281410_gunluk_entry_read_permissions.sql).
// Asıl koruma RLS'tedir; bu kontrol yalnızca doğru ekranı ve listeyi göstermek içindir.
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

  if (hasPermission === true) {
    return { status: "allowed", userId: user.id, scope: { kind: "all" } };
  }

  const { data: memberships, error: mentorError } = await supabase
    .schema("ortak")
    .from("squad_members")
    .select("squad_id, squads(name)")
    .eq("user_id", user.id)
    .eq("member_role", "mentor")
    .is("left_on", null)
    .order("squad_id")
    .overrideTypes<{ squad_id: number; squads: { name: string } | null }[], { merge: false }>();

  if (mentorError) {
    console.error("Panel: mentor ekibi okunamadı", mentorError);
    throw new Error("Yetki kontrolü yapılamadı.");
  }

  const squads: MentorSquad[] = (memberships ?? []).map((m) => ({
    id: m.squad_id,
    name: m.squads?.name ?? "—",
  }));

  return squads.length > 0
    ? { status: "allowed", userId: user.id, scope: { kind: "squads", squads } }
    : { status: "denied" };
});
