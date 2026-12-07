import type { Metadata } from "next";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import AttendanceFilters from "@/components/AttendanceFilters";
import AttendanceTable from "@/components/AttendanceTable";
import { buildAttendanceGrid, isIsoDate } from "@/lib/attendance-grid";
import { type DateRange, fetchAttendance, fetchDefaultRange, fetchSquads } from "@/lib/attendance-query";
import { checkRecordsAccess } from "@/lib/panel-access";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Katılım",
};

const ATTENDANCE_PATH = "/attendance";

// 19 · GNL-3.4-T2 · Katılım tablosu.
// Oturum ve filtreler isteğe bağlı olduğu için Suspense içinde okunur (cacheComponents).
export default function AttendancePage({ searchParams }: PageProps<"/attendance">) {
  return (
    <Suspense fallback={<p>Yükleniyor…</p>}>
      <AttendanceContent searchParams={searchParams} />
    </Suspense>
  );
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function AttendanceContent({ searchParams }: Pick<PageProps<"/attendance">, "searchParams">) {
  // Ekranı panel izni olanlar (program ekibi, mentor) görür; Direktörlük kişi bazlı veri görmez (PO, 7 Aralık).
  const access = await checkRecordsAccess();
  if (access.status === "denied") {
    return <AccessDenied />;
  }

  const params = await searchParams;
  const squadParam = Number(firstValue(params.squad));
  const squadId = Number.isInteger(squadParam) && squadParam > 0 ? squadParam : null;
  const fromParam = firstValue(params.from);
  const toParam = firstValue(params.to);

  // Adreste tarih yoksa açık sprint (AC1); biri verildiyse yalnız o kullanılır.
  const range: DateRange =
    isIsoDate(fromParam) || isIsoDate(toParam)
      ? { from: isIsoDate(fromParam) ? fromParam : null, to: isIsoDate(toParam) ? toParam : null }
      : await fetchDefaultRange();

  const [squads, rows] = await Promise.all([fetchSquads(), fetchAttendance(squadId, range)]);
  const grid = buildAttendanceGrid(rows);

  return (
    <main className={styles.page}>
      <h1>Katılım</h1>
      <AttendanceFilters
        path={ATTENDANCE_PATH}
        squads={squads}
        values={{ squadId, from: range.from ?? "", to: range.to ?? "" }}
      />
      {grid.rows.length === 0 ? (
        // AC7
        <p>Seçilen aralıkta gösterilecek kayıt yok.</p>
      ) : (
        <AttendanceTable grid={grid} />
      )}
    </main>
  );
}
