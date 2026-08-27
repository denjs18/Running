import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Suivi — callisthénie & habitudes",
  description:
    "Suivi quotidien des habitudes et des séances de callisthénie et de course à pied.",
};

export const viewport: Viewport = {
  themeColor: "#0b0f14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

const TABS = [
  { href: "/", label: "Aujourd'hui", icon: "✅" },
  { href: "/historique", label: "Séances", icon: "🏋️" },
  { href: "/stats", label: "Stats", icon: "📈" },
  { href: "/reglages", label: "Réglages", icon: "⚙️" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-dvh">
        <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
          <main className="flex-1 px-4 pt-5 pb-28">{children}</main>

          <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-2xl">
              {TABS.map((tab) => (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className="flex flex-1 flex-col items-center gap-0.5 py-3 text-[11px] text-muted transition-colors active:text-accent"
                >
                  <span className="text-lg leading-none">{tab.icon}</span>
                  {tab.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </body>
    </html>
  );
}
