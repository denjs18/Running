-- Schéma de l'app de suivi callisthénie / course à pied.
-- Idempotent : on peut le rejouer sans casser les données existantes.

create table if not exists exercises (
  id              serial primary key,
  name            text        not null unique,
  category        text        not null,                    -- equilibre | push | pull | core | jambes | cardio
  kind            text        not null,                    -- reps | hold | distance
  supports_weight boolean     not null default false,       -- lest / poids additionnel
  emoji           text,
  sort_order      integer     not null default 100,
  is_archived     boolean     not null default false,
  created_at      timestamptz not null default now(),
  constraint exercises_kind_check check (kind in ('reps', 'hold', 'distance'))
);

create table if not exists sessions (
  id            serial primary key,
  performed_on  date        not null default current_date,
  title         text,
  notes         text,
  created_at    timestamptz not null default now()
);

-- Une ligne = une série effectuée. L'interface les regroupe par exercice.
create table if not exists workout_sets (
  id           serial primary key,
  session_id   integer     not null references sessions(id) on delete cascade,
  exercise_id  integer     not null references exercises(id) on delete restrict,
  position     integer     not null default 0,
  reps         integer,                                     -- kind = reps
  weight_kg    numeric(6,2),                                -- lest éventuel
  duration_sec integer,                                     -- kind = hold, ou durée d'une course
  distance_km  numeric(6,2),                                -- kind = distance
  created_at   timestamptz not null default now()
);

create index if not exists workout_sets_session_idx on workout_sets (session_id, position, id);
create index if not exists workout_sets_exercise_idx on workout_sets (exercise_id, created_at desc);
create index if not exists sessions_performed_on_idx on sessions (performed_on desc, id desc);

-- ── Habitudes ───────────────────────────────────────────────────────────────

create table if not exists habits (
  id          serial primary key,
  name        text        not null unique,
  kind        text        not null default 'good',   -- good = à faire | avoid = à éviter
  group_name  text,                                   -- « Santé », « Foi », « Projets »…
  emoji       text,
  sort_order  integer     not null default 100,
  is_archived boolean     not null default false,
  created_at  timestamptz not null default now(),
  constraint habits_kind_check check (kind in ('good', 'avoid'))
);

-- Une ligne par habitude et par jour, uniquement les jours renseignés.
-- Absence de ligne = non renseigné, ce qui reste différent d'un échec.
-- done = true : habitude tenue (faite si `good`, évitée si `avoid`).
create table if not exists habit_logs (
  id         serial primary key,
  habit_id   integer     not null references habits(id) on delete cascade,
  day        date        not null default current_date,
  done       boolean     not null,
  created_at timestamptz not null default now(),
  unique (habit_id, day)
);

create index if not exists habit_logs_day_idx on habit_logs (day desc, habit_id);

-- ── Objectifs et automatisations ────────────────────────────────────────────
-- Ces colonnes arrivent après coup : « create table if not exists » ne les
-- ajouterait pas à une base déjà créée, d'où les `alter table`.

-- Objectif hebdomadaire d'une habitude (0 = pas d'objectif).
alter table habits add column if not exists target_per_week integer not null default 0;

-- Coche l'habitude automatiquement dès qu'une série est saisie ce jour-là.
alter table habits add column if not exists auto_from_session boolean not null default false;

-- Objectifs sport, en paires clé/valeur : sessions_per_week, km_per_week,
-- reps_per_week, hold_min_per_week. 0 ou ligne absente = pas d'objectif.
create table if not exists goals (
  key        text        primary key,
  target     numeric(8,2) not null default 0,
  updated_at timestamptz not null default now()
);
