import type { Metadata } from "next";
import { UYGULAMA_ADI } from "@gunluk/shared";
import "./globals.css";

export const metadata: Metadata = {
  title: `${UYGULAMA_ADI} · Panel`,
  description: "Program ekibinin kayıtları arayıp talepleri sonuçlandırdığı web paneli",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
