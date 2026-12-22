import { getPanelRole } from "@/lib/panel-role";
import Breadcrumb from "./Breadcrumb";
import { PAGE_SIZE } from "@/lib/records-query";
import styles from "./TopBar.module.css";

// Üst çubuk: yalnız yol göstergesi ve sayfa açıklaması. Arama üst çubukta değil, her sayfanın kendi tablosunun
// hemen üstündedir (TableSearch). Rol yoksa (ör. mentor) hiçbir şey çizilmez.
export default async function TopBar() {
  const { role } = await getPanelRole();
  if (!role) return null;
  // Sayfa açıklamaları başlığın altında, üst çubukta durur.
  const notes: Record<string, string> = {
    overview: role === "director" ? "Yalnız toplu sonuçlar; kişi bazlı veri gösterilmez." : "Programın güncel durumu.",
    records: `En yeni üstte · sayfa başına ${PAGE_SIZE} kayıt`,
    requests: "Gelen öneri ve destek talepleri; soldaki durum listesinden süzülür.",
    attendance: "Katılımcı × program günü · varsayılan: tüm ekipler, açık sprint",
    "team-comparison": "Kayıt bırakılan katılımcı-günü / toplam katılımcı-program günü.",
  };
  return (
    <header className={styles.bar}>
      <Breadcrumb notes={notes} />
    </header>
  );
}
