import Link from "next/link";
import type { InboxTab } from "@/lib/requests-query";
import styles from "./RequestTabs.module.css";

// Talep kutusunun üç sekmesi (GNL-3.6-T2, AC1). Seçili sekme adreste durur (?tab=), sayfa yenilenince kaybolmaz.
const TAB_LABELS: Record<InboxTab, string> = {
  awaiting: "Yanıt bekleyenler",
  mine: "Benim alanım",
  all: "Tümü",
};

export function inboxHref(tab: InboxTab): string {
  return tab === "awaiting" ? "/requests" : `/requests?tab=${tab}`;
}

export default function RequestTabs({ current }: { current: InboxTab }) {
  return (
    <nav className={styles.tabs} aria-label="Talep sekmeleri">
      {(Object.keys(TAB_LABELS) as InboxTab[]).map((tab) => (
        <Link
          key={tab}
          href={inboxHref(tab)}
          className={tab === current ? styles.active : styles.tab}
          aria-current={tab === current ? "page" : undefined}
        >
          {TAB_LABELS[tab]}
        </Link>
      ))}
    </nav>
  );
}
