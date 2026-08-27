/**
 * Protection par mot de passe unique. L'app expose un suivi personnel : sans
 * ça, connaître l'URL suffirait à tout lire et à tout modifier.
 *
 * Le cookie ne contient pas le mot de passe, mais une date d'expiration
 * signée avec lui (HMAC-SHA256). Il est donc infalsifiable sans le mot de
 * passe, et périme tout seul.
 */

const COOKIE_NAME = "suivi_session";
const MAX_AGE_SECONDS = 400 * 24 * 60 * 60; // ~13 mois : on ne se reconnecte pas tous les jours

export { COOKIE_NAME, MAX_AGE_SECONDS };

export function configuredPassword(): string | null {
  const value = process.env.APP_PASSWORD;
  return value && value.length > 0 ? value : null;
}

/**
 * Sans mot de passe configuré, on laisse passer en développement (confort)
 * mais on bloque en production : un déploiement public ne doit jamais se
 * retrouver ouvert par simple oubli de variable d'environnement.
 */
export function authDisabledInDev(): boolean {
  return configuredPassword() === null && process.env.NODE_ENV !== "production";
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sign(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload)));
}

/** Comparaison à temps constant : ne pas laisser fuiter le mot de passe par la durée. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(candidate: string): Promise<boolean> {
  const expected = configuredPassword();
  if (expected === null) return false;
  // On compare les empreintes, de longueur fixe, plutôt que les mots de passe :
  // sinon la comparaison révélerait déjà la longueur attendue.
  const [a, b] = await Promise.all([sign(candidate, "pw"), sign(expected, "pw")]);
  return safeEqual(a, b);
}

export async function createToken(): Promise<string | null> {
  const secret = configuredPassword();
  if (secret === null) return null;
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  return `${expires}.${await sign(String(expires), secret)}`;
}

export async function verifyToken(token: string | undefined): Promise<boolean> {
  const secret = configuredPassword();
  if (secret === null || !token) return false;

  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;

  return safeEqual(signature, await sign(expires, secret));
}
