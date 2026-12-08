import AttachmentList from "@/components/AttachmentList";
import { formatRecordDate } from "@/lib/record-format";
import type { MessageItem } from "@/lib/request-detail-query";
import styles from "./MessageThread.module.css";

// Talebin yazışma geçmişi, eskiden yeniye (GNL-3.7-T1, AC1).
export default function MessageThread({ messages }: { messages: MessageItem[] }) {
  if (messages.length === 0) {
    return <p>Henüz yazışma yok.</p>;
  }

  return (
    <ol className={styles.thread}>
      {messages.map((message) => (
        <li key={message.id} className={message.isResolution ? styles.resolution : styles.message}>
          <div className={styles.meta}>
            <strong>{message.senderName}</strong> <span className={styles.role}>{message.senderRole}</span> ·{" "}
            <time dateTime={message.createdAt}>{formatRecordDate(message.createdAt)}</time>
            {message.editedAt ? <span className={styles.role}> · düzenlendi</span> : null}
            {message.isResolution ? <span className={styles.badge}>Çözüm</span> : null}
          </div>
          <p className={styles.body}>{message.body}</p>
          {message.attachments.length > 0 ? <AttachmentList items={message.attachments} /> : null}
        </li>
      ))}
    </ol>
  );
}
