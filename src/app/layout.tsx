import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "AquaQuote — КП по сантехнике",
  description:
    "Подбор сантехнического оборудования и подготовка коммерческих предложений.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
