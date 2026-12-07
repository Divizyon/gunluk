import type { Metadata } from "next";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import RequestTabs from "@/components/RequestTabs";
import RequestsTable from "@/components/RequestsTable";
import { checkRequestsAccess } from "@/lib/panel-access";
import { fetchInbox, INBOX_LIMIT, parseInboxTab, type InboxTab } from "@/lib/requests-query";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Talepler",
};

// 09 · GNL-3.6-T2 · Talep kutusu sayfası
// Oturum ve ?tab isteğe bağlı olduğu için ikisi de Suspense içinde okunur (cacheComponents).
export default function RequestsPage({ searchParams }: PageProps<"/requests">) {
  return (
    <Suspense fallback={<p>Yükleniyor…</p>}>
      <RequestsContent searchParams={searchParams} />
    </Suspense>
  );
}

const EMPTY_MESSAGES: Record<InboxTab, string> = {
  awaiting: "Yanıt bekleyen talep yok.",
  mine: "Alanınızda talep yok.",
  all: "Henüz talep yok.",
};

async function RequestsContent({ searchParams }: Pick<PageProps<"/requests">, "searchParams">) {
  const access = await checkRequestsAccess();

  if (access.status === "denied") {
    return <AccessDenied />;
  }

  const { userId } = access;
  const tab = parseInboxTab((await searchParams).tab);
  const { rows, hasMore } = await fetchInbox(tab, userId);

  return (
    <main className={styles.page}>
      <h1>Talepler</h1>
      <RequestTabs current={tab} />
      {rows.length === 0 ? <p>{EMPTY_MESSAGES[tab]}</p> : <RequestsTable rows={rows} />}
      {hasMore ? <p className={styles.limitNote}>En yeni {INBOX_LIMIT} talep gösteriliyor.</p> : null}
    </main>
  );
}
