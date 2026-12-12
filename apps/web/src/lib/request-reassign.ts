import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// 16 · GNL-3.9-T1 · Talebi gruba ya da kişiye elle yönlendirme (admin).
//
// Yönlendirmeyi veritabanı yapar: gunluk.reassign_request (divizyon-veri 20261208095000_gunluk_talep_sema.sql,
// kuralları 20261211030100_gunluk_elle_yonlendirme.sql). Yalnız gunluk/requests_all/update izni olan çağırabilir;
// ya grup ya kişi (PO kararı, Aziz, 8 Aralık); kişi aktif bir sorumlu grubun üyesi olmalı; durum değişmez.
// Bu dosya yalnız seçeneği kime göstereceğimizi ve listeleri okur; asıl koruma veritabanındadır.
//
// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu tipler onlara bağlanır.

export type ReassignOption = { id: string; name: string };

export type ReassignOptions = {
  /** Aktif sorumlu gruplar. */
  groups: ReassignOption[];
  /** Aktif sorumlu grupların üyeleri (program ekibi, mentorlar); katılımcı listede olmaz (PO kararı). */
  people: ReassignOption[];
};

export type CurrentAssignment = {
  groupId: string | null;
  userId: string | null;
  /** Elle atanan kişinin adı; kişi atanmamışsa null. */
  userName: string | null;
};

const LOAD_ERROR = "Yönlendirme bilgileri yüklenemedi.";

/** Oturumdaki kişi talepleri yönlendirebilir mi (gunluk/requests_all/update)? Yalnız seçeneği göstermek için. */
export const canReassignRequests = cache(async (): Promise<boolean> => {
  const supabase = await createClient();

  const { data, error } = await supabase.schema("ortak").rpc("has_permission", {
    p_app: "gunluk",
    p_resource: "requests_all",
    p_action: "update",
  });

  if (error) {
    // İzin okunamazsa seçenek gösterilmez (güvenli taraf); sayfanın geri kalanı açılır. Hata yutulmaz, kaydedilir.
    console.error("Panel: yönlendirme izni okunamadı", error);
    return false;
  }
  return data === true;
});

/** Talebin şu anki ataması (grup ve elle atanan kişi). Talep görünmüyorsa null. */
export async function fetchCurrentAssignment(requestId: string): Promise<CurrentAssignment | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .schema("gunluk")
    .from("requests")
    .select("assigned_group_id, assigned_user_id")
    .eq("id", requestId)
    .maybeSingle()
    .overrideTypes<{ assigned_group_id: string | null; assigned_user_id: string | null }, { merge: false }>();

  if (error) {
    console.error("Panel: talebin ataması okunamadı", { requestId, error });
    throw new Error(LOAD_ERROR);
  }
  if (!data) {
    return null;
  }

  const userId = data.assigned_user_id;
  const names = userId ? await fetchUserNames([userId]) : new Map<string, string>();

  return {
    groupId: data.assigned_group_id,
    userId,
    userName: userId ? (names.get(userId) ?? "—") : null,
  };
}

/** Yönlendirme listeleri: aktif gruplar ve aktif grupların üyeleri, ada göre. */
export async function fetchReassignOptions(): Promise<ReassignOptions> {
  const supabase = await createClient();

  // Grup tablosu herkese okunur; üyelik satırlarının hepsini admin görür (RLS "group_members: yetkili okur").
  const [groupsResult, membersResult] = await Promise.all([
    supabase
      .schema("gunluk")
      .from("groups")
      .select("id, name")
      .eq("is_active", true)
      .order("name")
      .overrideTypes<{ id: string; name: string }[], { merge: false }>(),
    supabase
      .schema("gunluk")
      .from("group_members")
      .select("user_id, groups!inner(is_active)")
      .eq("groups.is_active", true)
      .overrideTypes<{ user_id: string }[], { merge: false }>(),
  ]);

  if (groupsResult.error || membersResult.error) {
    console.error("Panel: yönlendirme listeleri okunamadı", groupsResult.error ?? membersResult.error);
    throw new Error(LOAD_ERROR);
  }

  const userIds = [...new Set((membersResult.data ?? []).map((row) => row.user_id))];
  const names = userIds.length > 0 ? await fetchUserNames(userIds) : new Map<string, string>();

  return {
    groups: (groupsResult.data ?? []).map((g) => ({ id: g.id, name: g.name })),
    people: userIds
      .map((id) => ({ id, name: names.get(id) ?? "—" }))
      .sort((a, b) => a.name.localeCompare(b.name, "tr")),
  };
}

/** Kullanıcı id → "Ad Soyad" (ortak.users; oturum açan herkes okur). */
async function fetchUserNames(userIds: string[]): Promise<Map<string, string>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .schema("ortak")
    .from("users")
    .select("id, name, surname")
    .in("id", userIds)
    .overrideTypes<{ id: string; name: string | null; surname: string | null }[], { merge: false }>();

  if (error) {
    console.error("Panel: kişi adları okunamadı", error);
    throw new Error(LOAD_ERROR);
  }

  return new Map((data ?? []).map((row) => [row.id, `${row.name ?? ""} ${row.surname ?? ""}`.trim() || "—"]));
}
