# Suivi — habitudes & callisthénie

Deux suivis dans une seule app, pensée pour le téléphone :

- **les habitudes du jour** — sport, prière, avancée sur chaque projet, et les
  travers à éviter — cochées en une tape ;
- **les séances** de callisthénie (poids du corps et lesté), travail
  d'équilibre, gainage et course à pied.

## Les séances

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

## Les habitudes

Chaque habitude est soit **à faire** (sport, prière, avancer sur un projet),
soit **à éviter** (sucres, procrastination…). Dans les deux cas, ✓ veut dire
« tenue » : faite pour les premières, évitée pour les secondes. Le score du
jour et les séries se lisent donc de la même façon partout.

Trois états, pas deux :

| État | Sens |
|---|---|
| ✓ | tenue |
| ✕ | ratée |
| rien | **non renseigné** — un jour oublié n'est pas un échec |

C'est la distinction qui rend le suivi honnête : la série en cours n'est
interrompue que par un ✕ explicite, jamais par un jour non rempli. Retaper sur
le bouton actif efface la saisie du jour, et les flèches ‹ › permettent de
rattraper un jour passé.

Les habitudes livrées au départ (dont « Projet 1/2/3 ») sont **à renommer**
depuis Réglages — c'est prévu pour.

## Écrans

- **Aujourd'hui** — les habitudes du jour avec le score, la séance du jour, et
  le volume sport des 7 derniers jours. Navigation jour par jour.
- **Séance** — saisie des séries, regroupées par exercice ; date, titre et
  notes repliés dans « Détails ».
- **Séances** — l'historique complet, avec les totaux de chaque séance ;
  permet aussi de créer une séance à une date passée.
- **Stats** — pour chaque habitude, 30 jours en un coup d'œil, taux de
  réussite et série en cours ; puis le volume sport jour par jour, la
  répartition par catégorie et les records.
- **Réglages** — habitudes (ajout, renommage, groupe) et exercices. Masquer
  plutôt que supprimer : l'historique reste intact. La suppression définitive
  n'est proposée qu'après masquage, pour qu'elle demande deux gestes.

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
exists` et le seed `on conflict do nothing`. Rejouer la commande après une
mise à jour ajoute les nouvelles tables sans toucher aux séances, aux
habitudes ni aux exercices déjà enregistrés.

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
db/schema.sql          tables et index (sport + habitudes)
db/seed.sql            exercices et habitudes de départ
scripts/setup-db.mjs   joue les deux fichiers ci-dessus sur Neon
src/lib/db.ts          connexion Neon (instanciée à la demande)
src/lib/queries.ts     lectures
src/lib/actions.ts     écritures (Server Actions)
src/components/        cases à cocher, saisie des séries, graphiques
src/app/               les quatre écrans
```

Les tables `habits` / `habit_logs` et `sessions` / `workout_sets` sont
indépendantes : ajouter l'un n'a pas touché à l'autre, et supprimer une
habitude ne touche à aucune séance.
