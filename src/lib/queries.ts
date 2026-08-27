import { sql } from "@/lib/db";
import type {
  Exercise,
  Habit,
  HabitStats,
  HabitToday,
  Session,
  SessionSummary,
  SetWithExercise,
} from "@/lib/types";

/**
 * Postgres renvoie `numeric` sous forme de chaîne pour ne pas perdre de
 * précision. Ici les valeurs sont petites (kg, km), on repasse en number.
 */
function num(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  return typeof value === "number" ? value : Number(value);
}

export async function getExercises(): Promise<Exercise[]> {
  const rows = await sql`
    select id, name, category, kind, supports_weight, emoji, sort_order, is_archived
    from exercises
    where is_archived = false
    order by sort_order, name
  `;
  return rows as Exercise[];
}

export async function getAllExercises(): Promise<Exercise[]> {
  const rows = await sql`
    select id, name, category, kind, supports_weight, emoji, sort_order, is_archived
    from exercises
    order by is_archived, sort_order, name
  `;
  return rows as Exercise[];
}

/** Exercices les plus utilisés sur les 60 derniers jours, pour l'ajout rapide. */
export async function getFrequentExerciseIds(limit = 6): Promise<number[]> {
  const rows = await sql`
    select ws.exercise_id, count(*)::int as uses
    from workout_sets ws
    join sessions s on s.id = ws.session_id
    join exercises e on e.id = ws.exercise_id
    where s.performed_on >= current_date - interval '60 days'
      and e.is_archived = false
    group by ws.exercise_id
    order by uses desc, ws.exercise_id
    limit ${limit}
  `;
  return rows.map((r) => Number(r.exercise_id));
}

export async function getSession(id: number): Promise<Session | null> {
  const rows = await sql`
    select id, performed_on::text as performed_on, title, notes
    from sessions
    where id = ${id}
  `;
  return (rows[0] as Session) ?? null;
}

export async function getSessionSets(sessionId: number): Promise<SetWithExercise[]> {
  const rows = await sql`
    select ws.id, ws.session_id, ws.exercise_id, ws.position,
           ws.reps, ws.weight_kg, ws.duration_sec, ws.distance_km,
           e.name, e.kind, e.emoji, e.supports_weight, e.category
    from workout_sets ws
    join exercises e on e.id = ws.exercise_id
    where ws.session_id = ${sessionId}
    order by ws.position, ws.id
  `;
  return rows.map((r) => ({
    ...r,
    weight_kg: num(r.weight_kg),
    distance_km: num(r.distance_km),
  })) as SetWithExercise[];
}

export async function getSessionSummaries(limit = 30): Promise<SessionSummary[]> {
  const rows = await sql`
    select s.id,
           s.performed_on::text as performed_on,
           s.title,
           s.notes,
           coalesce(count(ws.id), 0)::int                     as set_count,
           coalesce(sum(ws.reps), 0)::int                     as total_reps,
           coalesce(sum(ws.duration_sec) filter (where e.kind = 'hold'), 0)::int as total_hold_sec,
           coalesce(sum(ws.distance_km), 0)                   as total_km,
           coalesce(
             array_agg(distinct e.name) filter (where e.name is not null),
             '{}'
           )                                                  as exercise_names
    from sessions s
    left join workout_sets ws on ws.session_id = s.id
    left join exercises e on e.id = ws.exercise_id
    group by s.id
    order by s.performed_on desc, s.id desc
    limit ${limit}
  `;
  return rows.map((r) => ({
    ...r,
    total_km: num(r.total_km) ?? 0,
    exercise_names: (r.exercise_names as string[]) ?? [],
  })) as SessionSummary[];
}

/** Dernière série enregistrée pour un exercice : sert de valeur par défaut. */
export async function getLastSetPerExercise(): Promise<
  Record<number, { reps: number | null; weight_kg: number | null; duration_sec: number | null; distance_km: number | null }>
> {
  const rows = await sql`
    select distinct on (ws.exercise_id)
           ws.exercise_id, ws.reps, ws.weight_kg, ws.duration_sec, ws.distance_km
    from workout_sets ws
    join sessions s on s.id = ws.session_id
    order by ws.exercise_id, s.performed_on desc, ws.id desc
  `;
  const out: Record<number, { reps: number | null; weight_kg: number | null; duration_sec: number | null; distance_km: number | null }> = {};
  for (const r of rows) {
    out[Number(r.exercise_id)] = {
      reps: r.reps === null ? null : Number(r.reps),
      weight_kg: num(r.weight_kg),
      duration_sec: r.duration_sec === null ? null : Number(r.duration_sec),
      distance_km: num(r.distance_km),
    };
  }
  return out;
}

export type PeriodTotals = {
  sessions: number;
  reps: number;
  hold_sec: number;
  km: number;
};

export async function getTotalsSince(days: number): Promise<PeriodTotals> {
  const rows = await sql`
    select count(distinct s.id)::int                          as sessions,
           coalesce(sum(ws.reps), 0)::int                     as reps,
           coalesce(sum(ws.duration_sec) filter (where e.kind = 'hold'), 0)::int as hold_sec,
           coalesce(sum(ws.distance_km), 0)                   as km
    from sessions s
    left join workout_sets ws on ws.session_id = s.id
    left join exercises e on e.id = ws.exercise_id
    where s.performed_on > current_date - ${days}::int
  `;
  const r = rows[0] ?? {};
  return {
    sessions: Number(r.sessions ?? 0),
    reps: Number(r.reps ?? 0),
    hold_sec: Number(r.hold_sec ?? 0),
    km: num(r.km) ?? 0,
  };
}

export type PersonalRecord = {
  exercise_id: number;
  name: string;
  emoji: string | null;
  kind: string;
  best_reps: number | null;
  best_weight: number | null;
  best_hold_sec: number | null;
  best_km: number | null;
  last_done: string | null;
};

export async function getPersonalRecords(): Promise<PersonalRecord[]> {
  const rows = await sql`
    select e.id as exercise_id, e.name, e.emoji, e.kind,
           max(ws.reps)                       as best_reps,
           max(ws.weight_kg)                  as best_weight,
           max(ws.duration_sec)               as best_hold_sec,
           max(ws.distance_km)                as best_km,
           max(s.performed_on)::text          as last_done
    from exercises e
    join workout_sets ws on ws.exercise_id = e.id
    join sessions s on s.id = ws.session_id
    group by e.id
    order by max(s.performed_on) desc, e.name
  `;
  return rows.map((r) => ({
    ...r,
    exercise_id: Number(r.exercise_id),
    best_reps: r.best_reps === null ? null : Number(r.best_reps),
    best_weight: num(r.best_weight),
    best_hold_sec: r.best_hold_sec === null ? null : Number(r.best_hold_sec),
    best_km: num(r.best_km),
  })) as PersonalRecord[];
}

export type DayVolume = {
  day: string;
  reps: number;
  hold_sec: number;
  km: number;
};

/** Une ligne par jour sur la période, y compris les jours de repos (0). */
export async function getDailyVolume(days: number): Promise<DayVolume[]> {
  const rows = await sql`
    select d.day::text as day,
           coalesce(sum(ws.reps), 0)::int                     as reps,
           coalesce(sum(ws.duration_sec) filter (where e.kind = 'hold'), 0)::int as hold_sec,
           coalesce(sum(ws.distance_km), 0)                   as km
    from (
           -- On caste en date : generate_series renvoie des timestamps, dont la
           -- version texte serait « 2026-08-27 00:00:00+00 » et casserait le
           -- formatage des dates côté JS.
           select generate_series(current_date - ${days - 1}::int, current_date, '1 day')::date as day
         ) d
    left join sessions s on s.performed_on = d.day
    left join workout_sets ws on ws.session_id = s.id
    left join exercises e on e.id = ws.exercise_id
    group by d.day
    order by d.day
  `;
  return rows.map((r) => ({
    day: r.day as string,
    reps: Number(r.reps),
    hold_sec: Number(r.hold_sec),
    km: num(r.km) ?? 0,
  }));
}

/** Nombre de jours consécutifs avec au moins une séance, en finissant hier ou aujourd'hui. */
export async function getStreak(): Promise<number> {
  const rows = await sql`
    select performed_on::text as day
    from sessions
    where performed_on <= current_date
    group by performed_on
    order by performed_on desc
    limit 400
  `;
  const days = rows.map((r) => r.day as string);
  if (days.length === 0) return 0;

  const oneDay = 86_400_000;
  const today = new Date(new Date().toISOString().slice(0, 10)).getTime();
  const first = new Date(days[0]).getTime();
  // Une séance faite hier compte toujours : la série n'est rompue qu'après un jour blanc complet.
  if (today - first > oneDay) return 0;

  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1]).getTime();
    const cur = new Date(days[i]).getTime();
    if (prev - cur === oneDay) streak++;
    else break;
  }
  return streak;
}

export async function getVolumeByCategory(days: number) {
  const rows = await sql`
    select e.category,
           coalesce(sum(ws.reps), 0)::int as reps,
           count(ws.id)::int              as sets
    from workout_sets ws
    join sessions s on s.id = ws.session_id
    join exercises e on e.id = ws.exercise_id
    where s.performed_on > current_date - ${days}::int
    group by e.category
    order by sets desc, reps desc
  `;
  return rows.map((r) => ({
    category: r.category as string,
    reps: Number(r.reps),
    sets: Number(r.sets),
  }));
}

// ── Habitudes ────────────────────────────────────────────────────────────────

export async function getHabits(): Promise<Habit[]> {
  const rows = await sql`
    select id, name, kind, group_name, emoji, sort_order, is_archived,
           target_per_week, auto_from_session
    from habits
    where is_archived = false
    order by sort_order, name
  `;
  return rows as Habit[];
}

export async function getAllHabits(): Promise<Habit[]> {
  const rows = await sql`
    select id, name, kind, group_name, emoji, sort_order, is_archived,
           target_per_week, auto_from_session
    from habits
    order by is_archived, sort_order, name
  `;
  return rows as Habit[];
}

/** Les habitudes actives avec leur statut pour un jour donné. */
export async function getHabitsForDay(day: string): Promise<HabitToday[]> {
  const rows = await sql`
    select h.id, h.name, h.kind, h.group_name, h.emoji, h.sort_order, h.is_archived,
           h.target_per_week, h.auto_from_session, l.done
    from habits h
    left join habit_logs l on l.habit_id = h.id and l.day = ${day}::date
    where h.is_archived = false
    order by h.sort_order, h.name
  `;
  return rows.map((r) => ({
    ...r,
    status: r.done === null || r.done === undefined ? null : r.done ? "win" : "miss",
  })) as HabitToday[];
}

/**
 * Série en cours : jours consécutifs tenus, en remontant depuis aujourd'hui.
 * Un jour non renseigné n'interrompt pas la série (on ne punit pas un oubli
 * de saisie), un échec explicite l'interrompt.
 */
function computeStreak(logs: { day: string; done: boolean }[], today: string): number {
  const byDay = new Map(logs.map((l) => [l.day, l.done]));
  let streak = 0;
  const cursor = new Date(`${today}T00:00:00Z`);

  for (let i = 0; i < 400; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    const done = byDay.get(iso);
    if (done === false) break;
    if (done === true) streak++;
    // `undefined` : jour non renseigné, on continue de remonter sans compter.
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

/** Habitudes avec série en cours, bilan sur 30 jours et historique jour par jour. */
export async function getHabitStats(days = 30): Promise<HabitStats[]> {
  const [habits, logs] = await Promise.all([
    getHabits(),
    sql`
      select habit_id, day::text as day, done
      from habit_logs
      where day > current_date - 400
      order by day desc
    `,
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const window: string[] = [];
  const cursor = new Date(`${today}T00:00:00Z`);
  for (let i = 0; i < days; i++) {
    window.unshift(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  const byHabit = new Map<number, { day: string; done: boolean }[]>();
  for (const row of logs) {
    const id = Number(row.habit_id);
    const entry = { day: row.day as string, done: Boolean(row.done) };
    const bucket = byHabit.get(id);
    if (bucket) bucket.push(entry);
    else byHabit.set(id, [entry]);
  }

  return habits.map((habit) => {
    const habitLogs = byHabit.get(habit.id) ?? [];
    const inWindow = new Map(
      habitLogs.filter((l) => l.day >= window[0]).map((l) => [l.day, l.done]),
    );
    const wins = [...inWindow.values()].filter(Boolean).length;

    return {
      ...habit,
      streak: computeStreak(habitLogs, today),
      wins_30: wins,
      misses_30: inWindow.size - wins,
      logged_30: inWindow.size,
      history: window.map((day) => {
        const done = inWindow.get(day);
        return { day, status: done === undefined ? null : done ? "win" : "miss" };
      }),
    } as HabitStats;
  });
}

/** Score du jour : habitudes tenues / habitudes renseignées. */
export async function getDayScore(day: string): Promise<{ wins: number; logged: number; total: number }> {
  const rows = await sql`
    select count(*) filter (where l.done) ::int as wins,
           count(l.id)::int                     as logged,
           count(h.id)::int                     as total
    from habits h
    left join habit_logs l on l.habit_id = h.id and l.day = ${day}::date
    where h.is_archived = false
  `;
  const r = rows[0] ?? {};
  return {
    wins: Number(r.wins ?? 0),
    logged: Number(r.logged ?? 0),
    total: Number(r.total ?? 0),
  };
}

/** Résumé de la séance d'un jour donné, s'il y en a une. */
export async function getSessionSummaryForDay(day: string): Promise<SessionSummary | null> {
  const rows = await sql`
    select s.id,
           s.performed_on::text as performed_on,
           s.title,
           s.notes,
           coalesce(count(ws.id), 0)::int                     as set_count,
           coalesce(sum(ws.reps), 0)::int                     as total_reps,
           coalesce(sum(ws.duration_sec) filter (where e.kind = 'hold'), 0)::int as total_hold_sec,
           coalesce(sum(ws.distance_km), 0)                   as total_km,
           coalesce(
             array_agg(distinct e.name) filter (where e.name is not null),
             '{}'
           )                                                  as exercise_names
    from sessions s
    left join workout_sets ws on ws.session_id = s.id
    left join exercises e on e.id = ws.exercise_id
    where s.performed_on = ${day}::date
    group by s.id
    order by s.id desc
    limit 1
  `;
  if (!rows[0]) return null;
  return {
    ...rows[0],
    total_km: num(rows[0].total_km) ?? 0,
    exercise_names: (rows[0].exercise_names as string[]) ?? [],
  } as SessionSummary;
}

// ── Objectifs ────────────────────────────────────────────────────────────────

export type Goals = {
  sessions_per_week: number;
  km_per_week: number;
  reps_per_week: number;
  hold_min_per_week: number;
};

const GOAL_DEFAULTS: Goals = {
  sessions_per_week: 0,
  km_per_week: 0,
  reps_per_week: 0,
  hold_min_per_week: 0,
};

export async function getGoals(): Promise<Goals> {
  const rows = await sql`select key, target from goals`;
  const goals = { ...GOAL_DEFAULTS };
  for (const row of rows) {
    const key = row.key as keyof Goals;
    if (key in goals) goals[key] = Number(row.target);
  }
  return goals;
}

/**
 * Avancement de la semaine en cours, du lundi à aujourd'hui — et non sur
 * sept jours glissants : un objectif hebdomadaire se remet à zéro le lundi.
 */
export async function getWeekProgress(): Promise<PeriodTotals> {
  const rows = await sql`
    select count(distinct s.id)::int                          as sessions,
           coalesce(sum(ws.reps), 0)::int                     as reps,
           coalesce(sum(ws.duration_sec) filter (where e.kind = 'hold'), 0)::int as hold_sec,
           coalesce(sum(ws.distance_km), 0)                   as km
    from sessions s
    left join workout_sets ws on ws.session_id = s.id
    left join exercises e on e.id = ws.exercise_id
    where s.performed_on >= date_trunc('week', current_date)::date
  `;
  const r = rows[0] ?? {};
  return {
    sessions: Number(r.sessions ?? 0),
    reps: Number(r.reps ?? 0),
    hold_sec: Number(r.hold_sec ?? 0),
    km: num(r.km) ?? 0,
  };
}

/** Habitudes tenues depuis lundi, pour les objectifs hebdomadaires. */
export async function getHabitWeekCounts(): Promise<Record<number, number>> {
  const rows = await sql`
    select habit_id, count(*)::int as wins
    from habit_logs
    where done = true and day >= date_trunc('week', current_date)::date
    group by habit_id
  `;
  return Object.fromEntries(rows.map((r) => [Number(r.habit_id), Number(r.wins)]));
}
