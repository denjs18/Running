import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, authDisabledInDev, configuredPassword, verifyToken } from "@/lib/auth";

/**
 * En Next 16 le fichier `middleware` est déprécié au profit de `proxy`.
 * Il s'exécute avant le rendu : c'est le seul endroit qui garantit qu'aucune
 * page ni route d'export ne réponde sans authentification.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (authDisabledInDev()) return NextResponse.next();

  // Sans mot de passe configuré en production, on refuse tout plutôt que
  // d'exposer les données : l'écran de connexion explique quoi faire.
  if (configuredPassword() === null) {
    return pathname === "/connexion"
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/connexion", request.url));
  }

  const authenticated = await verifyToken(request.cookies.get(COOKIE_NAME)?.value);

  if (pathname === "/connexion") {
    return authenticated
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  }

  if (!authenticated) {
    const target = new URL("/connexion", request.url);
    // On mémorise la page demandée pour y revenir après la connexion.
    if (pathname !== "/") target.searchParams.set("suite", pathname);
    return NextResponse.redirect(target);
  }

  return NextResponse.next();
}

export const config = {
  // Tout est protégé, y compris /api/export ; on ne laisse passer que les
  // fichiers statiques et les ressources nécessaires à l'installation PWA.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|sw.js).*)",
  ],
};
