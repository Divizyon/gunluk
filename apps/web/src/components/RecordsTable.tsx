import type { PanelEntryRow } from "@/lib/records-query";
import { bodyPreview, formatRecordDate, kindLabel, participantName } from "@/lib/record-format";
import styles from "./RecordsTable.module.css";

// Kayıt listesi tablosu (GNL-3.1-T3, AC3): katılımcı, ekip, tür, tarih, metnin ilk 140 karakteri.
export default function RecordsTable({ rows }: { rows: PanelEntryRow[] }) {
  // Dar ekranda (ör. 390 px) tablo sayfayı taşırmaz, kendi kutusunda yatay kaydırılır.
  // Kutu klavyeyle de kaydırılabilsin diye odaklanabilir ve adlandırılmış.
  return (
    <div className={styles.scroll} role="region" aria-label="Kayıtlar tablosu" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Katılımcı</th>
            <th scope="col">Ekip</th>
            <th scope="col">Tür</th>
            <th scope="col">Tarih</th>
            <th scope="col">Kayıt</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{participantName(row)}</td>
              <td>{row.squad_name ?? "—"}</td>
              <td>{kindLabel(row.kind)}</td>
              <td>
                <time dateTime={row.created_at}>{formatRecordDate(row.created_at)}</time>
              </td>
              <td className={styles.body}>{bodyPreview(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
