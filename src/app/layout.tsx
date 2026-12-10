import type { Metadata } from "next";
import "./globals.css";
import "./werent.css";
import { QueryProvider } from "@/lib/query-provider";
export const metadata: Metadata = {
  title: "WeRent — Rent better, wear happier",
  description: "Find the right fit before you rent.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
