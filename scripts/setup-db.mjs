#!/usr/bin/env node
// Crée les tables sur Neon puis insère les exercices de départ.
// Usage : npm run db:setup   (lit DATABASE_URL depuis .env.local ou .env)
import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "DATABASE_URL manquant.\n" +
      "Copie .env.example vers .env.local et colle ta chaîne de connexion Neon.",
  );
  process.exit(1);
}

const sql = neon(url);

async function run(file) {
  const content = await readFile(new URL(`../db/${file}`, import.meta.url), "utf8");
  // On découpe sur les `;` en fin de ligne : suffisant pour ces deux fichiers,
  // qui ne contiennent ni fonction PL/pgSQL ni `;` à l'intérieur d'une chaîne.
  const statements = content
    .split(/;\s*$/m)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.split("\n").every((l) => l.trim().startsWith("--")));

  for (const statement of statements) {
    await sql.query(statement);
  }
  console.log(`✓ ${file} (${statements.length} instructions)`);
}

await run("schema.sql");
await run("seed.sql");

const [{ count }] = await sql`select count(*)::int as count from exercises`;
console.log(`✓ Base prête — ${count} exercices disponibles.`);
