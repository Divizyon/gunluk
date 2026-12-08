"use client";

import { useActionState, useState } from "react";
import { type ReassignResult, type ReassignTarget, reassignRequest } from "@/app/requests/reassign-action";
import type { CurrentAssignment, ReassignOptions } from "@/lib/request-reassign";
import styles from "./ReassignForm.module.css";

// 16 · GNL-3.9-T1 · Talep detayında admin için "Yönlendir" bölümü. Yalnız yönlendirme izni olana gösterilir (AC1);
// yetkiyi asıl denetleyen veritabanıdır. Ya grup ya kişi seçilir (PO kararı): biri seçilince öteki kalkar.
// Yönlendirme durumu değiştirmez (AC2).

const CONNECTION_ERROR = "Talep yönlendirilemedi. Bağlantınızı kontrol edip tekrar deneyin.";

type Props = {
  requestId: string;
  options: ReassignOptions;
  current: CurrentAssignment;
};

export default function ReassignForm({ requestId, options, current }: Props) {
  const [kind, setKind] = useState<ReassignTarget["kind"]>(current.userId ? "user" : "group");
  const [groupId, setGroupId] = useState(current.groupId ?? "");
  const [userId, setUserId] = useState(current.userId ?? "");

  const selectedId = kind === "group" ? groupId : userId;
  const unchanged = kind === "group" ? groupId === (current.groupId ?? "") : userId === (current.userId ?? "");

  const [state, formAction, pending] = useActionState<ReassignResult, FormData>(async () => {
    try {
      return await reassignRequest(requestId, { kind, id: selectedId });
    } catch {
      // Sunucuya ulaşılamadı (ör. bağlantı kesik)
      return { status: "error", message: CONNECTION_ERROR };
    }
  }, { status: "idle" });

  const errorId = `reassign-${requestId}-error`;

  return (
    <form action={formAction} className={styles.form} aria-describedby={state.status === "error" ? errorId : undefined}>
      <fieldset className={styles.kinds}>
        <legend className={styles.legend}>Kime yönlendirilsin?</legend>
        <label>
          <input type="radio" name="kind" checked={kind === "group"} onChange={() => setKind("group")} /> Gruba
        </label>
        <label>
          <input type="radio" name="kind" checked={kind === "user"} onChange={() => setKind("user")} /> Kişiye
        </label>
      </fieldset>

      {kind === "group" ? (
        <label className={styles.field}>
          <span>Grup</span>
          <select value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            <option value="">Grup seçin</option>
            {options.groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label className={styles.field}>
          <span>Kişi</span>
          <select value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">Kişi seçin</option>
            {options.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}

      <p className={styles.hint}>
        {kind === "group"
          ? "Talep seçilen gruba atanır; elle atanmış kişi varsa kaldırılır."
          : "Talep seçilen kişiye atanır; atanmış grup varsa kaldırılır. Listede sorumlu grupların üyeleri var."}{" "}
        Talebin durumu değişmez.
      </p>

      {state.status === "error" && (
        <p id={errorId} role="alert" className={styles.error}>
          {state.message}
        </p>
      )}
      {state.status === "done" && !pending && (
        <p role="status" className={styles.done}>
          Talep yönlendirildi.
        </p>
      )}

      <button type="submit" disabled={selectedId === "" || unchanged || pending} className={styles.button}>
        {pending ? "Yönlendiriliyor…" : "Yönlendir"}
      </button>
    </form>
  );
}
