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

## Objectifs

Des cibles hebdomadaires, remises à zéro le lundi : nombre de séances,
kilomètres, répétitions, minutes de tenue, et un objectif par habitude
(« prière 7/7 », « projet 3/7 »). Un objectif à 0 masque sa jauge — pas de
barre vide qui ne veut rien dire. Tout se règle dans Réglages.

L'habitude « Sport » se coche toute seule dès qu'une série est saisie ce
jour-là (réglable par habitude, case « cocher via les séances »). Une saisie
faite à la main n'est jamais écrasée, même un ✕.

## Accès

L'app expose un suivi personnel : elle est protégée par un mot de passe
unique, défini par la variable d'environnement `APP_PASSWORD`.

- Le cookie déposé ne contient pas le mot de passe, mais une date
  d'expiration signée avec lui (HMAC-SHA256) : infalsifiable sans le mot de
  passe, et périmé au bout de ~13 mois.
- **En production, sans `APP_PASSWORD` définie, l'app refuse toute
  connexion** au lieu de s'ouvrir : un oubli de variable ne doit pas se
  traduire par des données publiques. En local, l'absence de mot de passe
  désactive simplement la demande.
- Le verrou est posé dans `src/proxy.ts`, avant tout rendu — il couvre les
  pages comme les routes d'export.

## Installation sur le téléphone

L'app est une PWA : depuis le navigateur, « Ajouter à l'écran d'accueil » lui
donne une icône et un lancement plein écran, sans barre d'adresse.

Le service worker est volontairement minimal : il rend l'app installable mais
ne met **rien** en cache. Les pages sont rendues depuis la base, et un cache
afficherait des habitudes cochées ou des séries périmées — pire que pas de
mode hors-ligne du tout.

## Exporter tes données

Depuis Réglages : le JSON contient l'intégralité de la base (restaurable),
les deux CSV s'ouvrent dans un tableur. Ces routes sont protégées par le même
mot de passe que le reste.

## Mise en route

1. Crée un projet sur [neon.tech](https://neon.tech) et copie la chaîne de
   connexion (celle qui contient `-pooler`).
2. Configure l'environnement :
   ```sh
   cp .env.example .env.local   # colle DATABASE_URL, et APP_PASSWORD si tu veux le verrou en local
   npm install
   npm run db:setup             # crée les tables, les exercices et les habitudes
   npm run dev
   ```
3. Ouvre <http://localhost:3000>.

`db:setup` est rejouable sans risque. Le schéma utilise `create table if not
exists` pour les tables et `alter table ... add column if not exists` pour les
colonnes ajoutées après coup — un `create table if not exists` seul
n'ajouterait rien à une table déjà créée. Le seed des habitudes ne s'exécute
que si la table est vide, pour ne pas ressusciter « Projet 1 » chez quelqu'un
qui l'a renommé.

Rejouer la commande après une mise à jour ajoute donc ce qui manque, sans
toucher aux séances, aux habitudes ni aux exercices existants.

## Déploiement

L'app fonctionne telle quelle sur Vercel : importe le dépôt et ajoute
`DATABASE_URL` **et `APP_PASSWORD`** dans les variables d'environnement du
projet. Sans la seconde, l'app se déploiera mais refusera toute connexion —
c'est voulu. Le pilote Neon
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
db/schema.sql          tables, index et migrations de colonnes
db/seed.sql            exercices et habitudes de départ
scripts/setup-db.mjs   joue les deux fichiers ci-dessus sur Neon
src/proxy.ts           le verrou d'accès, avant tout rendu
src/lib/auth.ts        signature et vérification du cookie de session
src/lib/db.ts          connexion Neon (instanciée à la demande)
src/lib/queries.ts     lectures
src/lib/actions.ts     écritures (Server Actions)
src/components/        cases à cocher, saisie des séries, graphiques
src/app/               les écrans, le manifeste PWA et la route d'export
```

> Note Next.js 16 : le fichier `middleware.ts` est déprécié, remplacé par
> `proxy.ts` exportant une fonction `proxy`.

Les tables `habits` / `habit_logs` et `sessions` / `workout_sets` sont
indépendantes : ajouter l'un n'a pas touché à l'autre, et supprimer une
habitude ne touche à aucune séance.
