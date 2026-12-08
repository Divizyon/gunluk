"use client";

import { useActionState, useState } from "react";
import { type SendReplyResult, sendRequestReply } from "@/app/requests/actions";
import styles from "./ReplyBox.module.css";

// 13 · GNL-3.7-T3 · Panelden talebe yanıt yazma kutusu. Talep detay sayfasında (11 · GNL-3.7-T1) yazışmanın altında durur.
// Metin alanı kontrollüdür: React form gönderiminden sonra kontrolsüz alanları sıfırlar; burada metin yalnız mesaj
// gönderilince temizlenir, hata olursa (bağlantı kesik dahil) yazılan metin kalır (AC6).

const CONNECTION_ERROR = "Mesaj gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin; yazdığınız metin duruyor.";

export default function ReplyBox({ requestId }: { requestId: string }) {
  const [body, setBody] = useState("");

  const [state, formAction, pending] = useActionState<SendReplyResult, FormData>(async () => {
    let result: SendReplyResult;
    try {
      result = await sendRequestReply(requestId, body);
    } catch {
      // Sunucuya ulaşılamadı (ör. bağlantı kesik)
      result = { status: "error", message: CONNECTION_ERROR };
    }
    if (result.status === "sent") {
      setBody("");
    }
    return result;
  }, { status: "idle" });

  const isBlank = !/\S/.test(body);

  return (
    <form action={formAction} className={styles.box}>
      <label htmlFor={`reply-${requestId}`} className={styles.label}>
        Yanıt yaz
      </label>
      <textarea
        id={`reply-${requestId}`}
        name="body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={4}
        className={styles.textarea}
        aria-describedby={state.status === "error" ? `reply-${requestId}-error` : undefined}
      />
      {state.status === "error" && (
        <p id={`reply-${requestId}-error`} role="alert" className={styles.error}>
          {state.message}
        </p>
      )}
      {/* AC4: boş (ya da yalnız boşluktan oluşan) mesaj gönderilemez */}
      <button type="submit" disabled={isBlank || pending} className={styles.button}>
        {pending ? "Gönderiliyor…" : "Gönder"}
      </button>
    </form>
  );
}
