import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/BottomNav";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Suivi — callisthénie & habitudes",
  description:
    "Suivi quotidien des habitudes et des séances de callisthénie et de course à pied.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Suivi" },
};

export const viewport: Viewport = {
  themeColor: "#0b0f14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh">
        <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
          <main className="flex-1 px-4 pt-5 pb-28">{children}</main>
          <BottomNav />
        </div>
        <ServiceWorker />
      </body>
    </html>
  );
}
