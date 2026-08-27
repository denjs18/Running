import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Connexion Neon (HTTP, sans pool à gérer : parfait pour les Server Actions).
 *
 * L'instanciation est paresseuse : Next charge ce module au build, même quand
 * aucune requête n'est jouée, et on ne veut pas échouer alors si DATABASE_URL
 * n'est fourni qu'à l'exécution.
 */
let client: NeonQueryFunction<false, false> | null = null;

function getClient(): NeonQueryFunction<false, false> {
  if (client) return client;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL manquant. Copie .env.example vers .env.local, colle ta chaîne de connexion Neon, puis lance `npm run db:setup`.",
    );
  }
  client = neon(url);
  return client;
}

/** Template balisé, connexion ouverte au premier appel. */
export const sql = ((strings: TemplateStringsArray, ...values: unknown[]) =>
  getClient()(strings, ...values)) as NeonQueryFunction<false, false>;
