import type { Metadata } from "next";
import { Suspense } from "react";
import ErisimYok from "@/components/AccessDenied";
import { kayitlarErisiminiDenetle } from "@/lib/panel-access";

export const metadata: Metadata = {
  title: "Kayıtlar",
};

// Oturum isteğe bağlı olduğu için yetki kontrolü Suspense içinde yapılır (cacheComponents).
export default function KayitlarPage() {
  return (
    <Suspense fallback={<p>Yükleniyor…</p>}>
      <KayitlarIcerigi />
    </Suspense>
  );
}

async function KayitlarIcerigi() {
  const erisim = await kayitlarErisiminiDenetle();

  if (erisim.durum === "yetkisiz") {
    return <ErisimYok />;
  }

  // Listeleme GNL-3.1'in sonraki task'larında gelecek.
  return (
    <main>
      <h1>Kayıtlar</h1>
    </main>
  );
}
