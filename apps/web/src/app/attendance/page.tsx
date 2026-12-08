import type { Metadata } from "next";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import AttendanceFilters from "@/components/AttendanceFilters";
import AttendanceTable from "@/components/AttendanceTable";
import EntryDetailPanel from "@/components/EntryDetailPanel";
import ParticipantHistory from "@/components/ParticipantHistory";
import { buildAttendanceGrid, isIsoDate } from "@/lib/attendance-grid";
import { type DateRange, fetchAttendance, fetchDefaultRange, fetchSquads } from "@/lib/attendance-query";
import { fetchEntryDetail } from "@/lib/entry-detail-query";
import { checkRecordsAccess } from "@/lib/panel-access";
import { isUserId } from "@/lib/participant-history";
import { fetchParticipantHistory } from "@/lib/participant-history-query";
import { participantName } from "@/lib/record-format";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Katılım",
};

const ATTENDANCE_PATH = "/attendance";

// 19 · GNL-3.4-T2 · Katılım tablosu.
// 20 · GNL-3.4-T3 · Katılımcı adına tıklanınca (?participant=<kullanıcı id>) yanında kayıt geçmişi paneli.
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
  // Ekranı şimdilik yalnız program ekibi (panel_records izni, scope "all") görür; Direktörlük kişi bazlı veri
  // görmez (PO, 7 Aralık). Mentor da erişim yok sayfasını görür: squad_attendance panel_records istiyor
  // (divizyon-veri #122), mentorda bu izin yok. Mentorun katılım erişimi GNL-3.3-T4'te gelecek.
  const access = await checkRecordsAccess();
  if (access.status === "denied" || access.scope.kind !== "all") {
    return <AccessDenied />;
  }

  const params = await searchParams;
  const squadParam = Number(firstValue(params.squad));
  const squadId = Number.isInteger(squadParam) && squadParam > 0 ? squadParam : null;
  const fromParam = firstValue(params.from);
  const toParam = firstValue(params.to);
  const participantParam = firstValue(params.participant);
  const participantId = isUserId(participantParam) ? participantParam : null;
  // Seçili kayıt (?entry=<kayıt id>): kayıt detay paneli (06 · GNL-3.1-T4) açılır; kapatınca katılımcı paneli kalır.
  const entryParam = firstValue(params.entry);
  const entryId = participantId && isUserId(entryParam) ? entryParam : null;

  // Adreste tarih yoksa açık sprint (AC1); biri verildiyse yalnız o kullanılır.
  const range: DateRange =
    isIsoDate(fromParam) || isIsoDate(toParam)
      ? { from: isIsoDate(fromParam) ? fromParam : null, to: isIsoDate(toParam) ? toParam : null }
      : await fetchDefaultRange();

  const [squads, rows, history, entry] = await Promise.all([
    fetchSquads(),
    fetchAttendance(squadId, range),
    participantId ? fetchParticipantHistory(participantId, range) : null,
    entryId ? fetchEntryDetail(entryId) : null,
  ]);
  const grid = buildAttendanceGrid(rows);

  // Paneli açan ve kapatan bağlantılar adresteki filtreleri olduğu gibi korur; tarih yoksa varsayılan
  // aralık (açık sprint) geçerli kalır.
  const attendanceHref = (participant: string | null, entry: string | null = null) => {
    const query = new URLSearchParams();
    if (squadId !== null) query.set("squad", String(squadId));
    if (isIsoDate(fromParam)) query.set("from", fromParam);
    if (isIsoDate(toParam)) query.set("to", toParam);
    if (participant) query.set("participant", participant);
    if (participant && entry) query.set("entry", entry);
    const text = query.toString();
    return text ? `${ATTENDANCE_PATH}?${text}` : ATTENDANCE_PATH;
  };

  // Ad tablodaki satırdan; katılımcı seçili ekipte değilse kayıttan; ikisi de yoksa genel ad.
  const participantLabel =
    grid.rows.find((r) => r.userId === participantId)?.name ??
    (history?.entries[0] ? participantName(history.entries[0]) : "Katılımcı");

  return (
    <main className={styles.page}>
      <h1>Katılım</h1>
      <AttendanceFilters
        participantId={participantId}
        path={ATTENDANCE_PATH}
        squads={squads}
        values={{ squadId, from: range.from ?? "", to: range.to ?? "" }}
      />
      <div className={history ? styles.withPanel : undefined}>
        <div className={styles.tableArea}>
          {grid.rows.length === 0 ? (
            // AC7
            <p>Seçilen aralıkta gösterilecek kayıt yok.</p>
          ) : (
            <AttendanceTable
              grid={grid}
              selectedUserId={participantId}
              participantHref={(userId) => attendanceHref(userId)}
            />
          )}
        </div>
        {history ? (
          <ParticipantHistory
            name={participantLabel}
            range={range}
            history={history}
            closeHref={attendanceHref(null)}
            selectedEntryId={entryId}
            entryHref={(id) => attendanceHref(participantId, id)}
          />
        ) : null}
      </div>
      {entryId ? <EntryDetailPanel entry={entry} closeHref={attendanceHref(participantId)} /> : null}
    </main>
  );
}
