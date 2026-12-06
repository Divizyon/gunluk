import type { Metadata } from "next";
import { Suspense } from "react";
import AccessDenied from "@/components/AccessDenied";
import { checkRecordsAccess } from "@/lib/panel-access";

export const metadata: Metadata = {
  title: "Kayıtlar",
};

// Oturum isteğe bağlı olduğu için yetki kontrolü Suspense içinde yapılır (cacheComponents).
export default function RecordsPage() {
  return (
    <Suspense fallback={<p>Yükleniyor…</p>}>
      <RecordsContent />
    </Suspense>
  );
}

async function RecordsContent() {
  const access = await checkRecordsAccess();

  if (access.status === "denied") {
    return <AccessDenied />;
  }

  // Listeleme GNL-3.1'in sonraki task'larında gelecek.
  return (
    <main>
      <h1>Kayıtlar</h1>
    </main>
  );
}
