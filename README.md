# Suivi callisthénie

Application de suivi d'entraînement : callisthénie (poids du corps et lesté),
travail d'équilibre, gainage, et course à pied. Pensée pour être utilisée sur
téléphone, pendant la séance, en deux ou trois tapes par série.

## Principe

Une **séance** contient des **séries**. Chaque exercice se mesure d'une des
trois façons suivantes, et l'interface n'affiche que les champs concernés :

| Mesure | Ce qu'on saisit | Exemples |
|---|---|---|
| `reps` | répétitions, plus un lest optionnel en kg | pompes, dips, tractions, abdos, squats |
| `hold` | durée de tenue en secondes | équilibre (handstand), gainage, L-sit |
| `distance` | kilomètres et durée | course à pied |

Les valeurs proposées sont celles de la dernière fois que tu as fait
l'exercice : enchaîner une série revient à taper « Ajouter ». Le bouton
« ↻ idem » duplique une série déjà enregistrée.

## Écrans

- **Séances** — bouton unique pour ouvrir (ou reprendre) la séance du jour,
  volume des 7 derniers jours, série de jours consécutifs.
- **Séance** — saisie des séries, regroupées par exercice ; date, titre et
  notes repliés dans « Détails ».
- **Historique** — toutes les séances, avec leurs totaux ; permet aussi de
  créer une séance à une date passée.
- **Stats** — volume jour par jour sur 30 jours (répétitions, tenue, course),
  répartition par catégorie, records par exercice.
- **Exos** — ajouter tes propres exercices, masquer ceux que tu ne fais pas.
  Masquer plutôt que supprimer : les séances passées gardent leur historique.

## Mise en route

1. Crée un projet sur [neon.tech](https://neon.tech) et copie la chaîne de
   connexion (celle qui contient `-pooler`).
2. Configure l'environnement :
   ```sh
   cp .env.example .env.local   # puis colle ta chaîne dans DATABASE_URL
   npm install
   npm run db:setup             # crée les tables et les exercices de départ
   npm run dev
   ```
3. Ouvre <http://localhost:3000>.

`db:setup` est rejouable sans risque : le schéma utilise `create table if not
exists` et le seed `on conflict do nothing`, donc tes données et tes exercices
personnalisés sont préservés.

## Déploiement

L'app fonctionne telle quelle sur Vercel : importe le dépôt et ajoute
`DATABASE_URL` dans les variables d'environnement du projet. Le pilote Neon
utilisé (`@neondatabase/serverless`) parle en HTTP, il n'y a donc pas de pool
de connexions à gérer côté serverless.

## Stack

Next.js 16 (App Router, Server Actions) · React 19 · Tailwind CSS v4 ·
Neon Postgres.

Pas d'ORM : les requêtes sont écrites en SQL dans `src/lib/queries.ts` et les
écritures dans `src/lib/actions.ts`, toutes paramétrées via les templates
`sql` du pilote Neon.

## Structure

```
db/schema.sql          tables et index
db/seed.sql            exercices de départ
scripts/setup-db.mjs   joue les deux fichiers ci-dessus sur Neon
src/lib/db.ts          connexion Neon (instanciée à la demande)
src/lib/queries.ts     lectures
src/lib/actions.ts     écritures (Server Actions)
src/components/        saisie des séries, graphiques, cartes
src/app/               les quatre écrans
```
