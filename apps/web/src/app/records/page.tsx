import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import Pagination from "@/components/Pagination";
import RecordsTable from "@/components/RecordsTable";
import { checkRecordsAccess } from "@/lib/panel-access";
import { fetchRecordsPage, parsePage } from "@/lib/records-query";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Kayıtlar",
};

const RECORDS_PATH = "/records";

function pageHref(page: number): string {
  return page > 1 ? `${RECORDS_PATH}?page=${page}` : RECORDS_PATH;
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

  // Mentor yalnız kendi ekibinin kayıtlarını görür (GNL-3.3-T1, AC2)
  const mentorSquads = access.scope.kind === "squads" ? access.scope.squads : null;

  const page = parsePage((await searchParams).page);
  const result = await fetchRecordsPage(page, mentorSquads?.map((s) => s.id));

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
