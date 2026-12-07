import "server-only";

import { createClient } from "@/lib/supabase/server";

// 03 · GNL-3.6-T1 · Talep görme kuralını bağla ve "panelde ilk açılma" alanını doldur.
//
// Görme kuralı: panel talepleri doğrudan gunluk.requests'ten okur. Hangi taleplerin döneceğine RLS karar verir;
// politika tek kurala bağlı: gunluk.can_see_request (GNL-2.10-T1, divizyon-veri 20261209281000_gunluk_talep_erisim_kurali.sql).
// Burada ayrı bir okuma kuralı ya da kullanıcıya göre filtre yazılmaz (kabul kriteri 1).
//
// İlk açılma: gunluk.mark_request_opened_in_panel(id) (divizyon-veri 20261208095000_gunluk_talep_sema.sql).
// Yalnız talebin sorumlusu çağırabilir; alanı yalnız boşsa doldurur, sonraki açılışlarda değiştirmez (kabul kriteri 2).
// Bu davranışın testi veritabanında: divizyon-veri supabase/tests/gunluk/request_panel_open.test.sql.
//
// Kullananlar: 09 · GNL-3.6-T2 Talep kutusu (açılmamış satır kalın, AC5) ve 11 · GNL-3.7-T1 Talep detayı (ilk açılış).
//
// GEÇİCİ TİPLER: veritabanından üretilen tipler @gunluk/shared'e gelince (T35) bu tipler onlara bağlanır.

/** gunluk.requests'ten panel listesinin okuduğu kolonlar. */
export type PanelRequestRow = {
  id: string;
  tracking_no: string;
  title: string;
  /** gunluk.request_statuses.code: open, claimed, answered, closed, cancelled */
  status: string;
  created_at: string;
  /** Panelde ilk açılma zamanı; talep panelde hiç açılmadıysa null. */
  first_opened_in_panel_at: string | null;
};

const COLUMNS = "id, tracking_no, title, status, created_at, first_opened_in_panel_at";

/** Talep panelde henüz açılmadıysa true. Talep kutusunda satır kalın gösterilir (GNL-3.6, AC5). */
export function isUnopened(row: Pick<PanelRequestRow, "first_opened_in_panel_at">): boolean {
  return row.first_opened_in_panel_at === null;
}

/**
 * Oturum açan kişinin görebildiği talepler, en yeni önce.
 * Filtre yok: görünürlüğü yalnız RLS (gunluk.can_see_request) belirler.
 */
export async function fetchPanelRequests(): Promise<PanelRequestRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .schema("gunluk")
    .from("requests")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .overrideTypes<PanelRequestRow[], { merge: false }>();

  if (error) {
    console.error("Panel: talep listesi okunamadı", error);
    throw new Error("Talepler yüklenemedi.");
  }

  return data ?? [];
}

/**
 * Talep panelde açıldığında çağrılır. İlk çağrıda "panelde ilk açılma" alanını doldurur, sonrakilerde değiştirmez.
 * Talebin sorumlusu olmayan (ör. talep sahibi) çağırırsa veritabanı 42501 döner; panel bunu sayfayı bozmadan kaydeder,
 * çünkü alanın dolmaması talebi okumaya engel değildir.
 */
export async function markRequestOpenedInPanel(requestId: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.schema("gunluk").rpc("mark_request_opened_in_panel", {
    p_request_id: requestId,
  });

  if (error) {
    console.error("Panel: talebin ilk açılma zamanı yazılamadı", { requestId, error });
  }
}
