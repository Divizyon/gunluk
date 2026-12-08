import type { AttachmentItem } from "@/lib/request-detail-query";
import styles from "./AttachmentList.module.css";

// Talebin ya da bir mesajın ekleri. Bağlantılar imzalı URL'dir, süresi dolunca sayfa yenilenir.
function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AttachmentList({ items }: { items: AttachmentItem[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          {item.url ? (
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              {item.fileName}
            </a>
          ) : (
            <span title="Bağlantı oluşturulamadı">{item.fileName}</span>
          )}{" "}
          <span className={styles.size}>({formatSize(item.sizeBytes)})</span>
        </li>
      ))}
    </ul>
  );
}
