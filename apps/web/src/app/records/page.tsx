import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import Pagination from "@/components/Pagination";
import EntryDetailPanel from "@/components/EntryDetailPanel";
import RecordsTable from "@/components/RecordsTable";
import { fetchEntryDetail } from "@/lib/entry-detail-query";
import { checkRecordsAccess } from "@/lib/panel-access";
import { isUserId as isUuid } from "@/lib/participant-history";
import { fetchRecordsPage, parsePage } from "@/lib/records-query";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Kayıtlar",
};

const RECORDS_PATH = "/records";

/** Sayfa ve (varsa) açık kayıt adresi: /records?page=2&entry=<kayıt id>. */
function pageHref(page: number, entry: string | null = null): string {
  const query = new URLSearchParams();
  if (page > 1) query.set("page", String(page));
  if (entry) query.set("entry", entry);
  const text = query.toString();
  return text ? `${RECORDS_PATH}?${text}` : RECORDS_PATH;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// Oturum ve ?page isteğe bağlı olduğu için ikisi de Suspense içinde okunur (cacheComponents).
export default function RecordsPage({ searchParams }: PageProps<"/records">) {
  return (
    <Suspense fallback={<p>Yükleniyor…</p>}>
      <RecordsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RecordsContent({ searchParams }: Pick<PageProps<"/records">, "searchParams">) {
  const access = await checkRecordsAccess();

  if (access.status === "denied") {
    return <AccessDenied />;
  }

  const params = await searchParams;
  const page = parsePage(params.page);
  // 06 · GNL-3.1-T4: ?entry=<kayıt id> kayıt detay panelini açar. Bozuk değer sorguya gitmez.
  const entryParam = firstValue(params.entry);
  const entryId = isUuid(entryParam) ? entryParam : null;

  const [result, entry] = await Promise.all([
    fetchRecordsPage(page),
    entryId ? fetchEntryDetail(entryId) : null,
  ]);

  // Son sayfadan büyük bir sayfa istendiyse son sayfaya gönder
  if (result.total > 0 && result.rows.length === 0) {
    redirect(pageHref(result.pageCount));
  }

  return (
    <main className={styles.page}>
      <h1>Kayıtlar</h1>
      {result.total === 0 ? (
        // AC6
        <p>Henüz kayıt yok</p>
      ) : (
        <>
          <RecordsTable rows={result.rows} selectedId={entryId} entryHref={(id) => pageHref(result.page, id)} />
          <Pagination page={result.page} pageCount={result.pageCount} hrefFor={(p) => pageHref(p)} />
        </>
      )}
      {entryId ? <EntryDetailPanel entry={entry} closeHref={pageHref(result.page)} /> : null}
    </main>
  );
}
