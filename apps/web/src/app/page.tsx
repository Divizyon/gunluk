import { UYGULAMA_ADI } from "@gunluk/shared";

// Boş iskelet: ortak paketten (@gunluk/shared) okunan uygulama adını gösterir.
export default function Home() {
  return (
    <main>
      <h1>{UYGULAMA_ADI}</h1>
      <p>Web panel iskeleti çalışıyor.</p>
    </main>
  );
}
