"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Aujourd'hui", icon: "✅" },
  { href: "/historique", label: "Séances", icon: "🏋️" },
  { href: "/stats", label: "Stats", icon: "📈" },
  { href: "/reglages", label: "Réglages", icon: "⚙️" },
];

export function BottomNav() {
  const pathname = usePathname();
  // Pas de navigation sur l'écran de connexion : il n'y a rien derrière.
  if (pathname === "/connexion") return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-2xl">
        {TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 py-3 text-[11px] transition-colors ${
                active ? "text-accent" : "text-muted"
              }`}
            >
              <span className="text-lg leading-none">{tab.icon}</span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
