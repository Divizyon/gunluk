import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import Pagination from "@/components/Pagination";
import RecordsTable from "@/components/RecordsTable";
import { checkRecordsAccess } from "@/lib/panel-access";
import { parseRecordsFilters, recordsSearchParams, type RecordsFilters } from "@/lib/records-filters";
import { fetchRecordsPage, parsePage } from "@/lib/records-query";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Kayıtlar",
};

const RECORDS_PATH = "/records";

/** Sayfa bağlantısı; arama ve filtreler korunur (GNL-3.2-T1). */
function recordsHref(filters: RecordsFilters, page = 1): string {
  const query = recordsSearchParams(filters, page).toString();
  return query ? `${RECORDS_PATH}?${query}` : RECORDS_PATH;
}

// Oturum ve URL sorgusu (?page, arama ve filtreler) isteğe bağlı olduğu için Suspense içinde okunur (cacheComponents).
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

  // Mentor yalnız kendi ekibinin kayıtlarını görür (GNL-3.3-T1, AC2)
  const mentorSquads = access.scope.kind === "squads" ? access.scope.squads : null;

  const params = await searchParams;
  const page = parsePage(params.page);
  const filters = parseRecordsFilters(params);
  const result = await fetchRecordsPage(page, filters, mentorSquads?.map((s) => s.id));
  const pageHref = (target: number) => recordsHref(filters, target);

  // Son sayfadan büyük bir sayfa istendiyse son sayfaya gönder
  if (result.total > 0 && result.rows.length === 0) {
    redirect(pageHref(result.pageCount));
  }

  return (
    <main className={styles.page}>
      <h1>Kayıtlar</h1>
      {mentorSquads && (
        <p className={styles.squads}>
          {mentorSquads.length > 1 ? "Ekipler" : "Ekip"}: {mentorSquads.map((s) => s.name).join(", ")}
        </p>
      )}
      {result.total === 0 ? (
        // AC6
        <p>Henüz kayıt yok</p>
      ) : (
        <>
          <RecordsTable rows={result.rows} />
          <Pagination page={result.page} pageCount={result.pageCount} hrefFor={pageHref} />
        </>
      )}
    </main>
  );
}
