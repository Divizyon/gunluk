import Link from "next/link";
import { NO_FILTERS, type RequestFilters, writeRequestFilters } from "@/lib/request-filters";
import type { InboxTab } from "@/lib/requests-query";
import styles from "./RequestTabs.module.css";

// Talep kutusunun üç sekmesi (GNL-3.6-T2, AC1). Seçili sekme adreste durur (?tab=), sayfa yenilenince kaybolmaz.
const TAB_LABELS: Record<InboxTab, string> = {
  awaiting: "Yanıt bekleyenler",
  mine: "Benim alanım",
  all: "Tümü",
};

/**
 * Talep kutusunun adresi: sekme ve filtreler (GNL-3.6-T3). Sekme değişince filtreler korunur, filtre değişince sekme.
 * İlk sekme (awaiting) adrese yazılmaz.
 */
export function inboxHref(tab: InboxTab, filters: RequestFilters = NO_FILTERS): string {
  const params = new URLSearchParams();
  if (tab !== "awaiting") params.set("tab", tab);
  writeRequestFilters(params, filters);
  const query = params.toString();
  return query ? `/requests?${query}` : "/requests";
}

export default function RequestTabs({ current, filters }: { current: InboxTab; filters: RequestFilters }) {
  return (
    <nav className={styles.tabs} aria-label="Talep sekmeleri">
      {(Object.keys(TAB_LABELS) as InboxTab[]).map((tab) => (
        <Link
          key={tab}
          href={inboxHref(tab, filters)}
          className={tab === current ? styles.active : styles.tab}
          aria-current={tab === current ? "page" : undefined}
        >
          {TAB_LABELS[tab]}
        </Link>
      ))}
    </nav>
  );
}
