"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  COOKIE_NAME,
  MAX_AGE_SECONDS,
  checkPassword,
  createToken,
} from "@/lib/auth";
import { sql } from "@/lib/db";
import type { ExerciseKind } from "@/lib/types";

function toInt(value: FormDataEntryValue | null): number | null {
  if (value === null) return null;
  const trimmed = String(value).trim();
  if (trimmed === "") return null;
  const n = Number.parseInt(trimmed, 10);
  return Number.isFinite(n) ? n : null;
}

function toFloat(value: FormDataEntryValue | null): number | null {
  if (value === null) return null;
  const trimmed = String(value).trim().replace(",", ".");
  if (trimmed === "") return null;
  const n = Number.parseFloat(trimmed);
  return Number.isFinite(n) ? n : null;
}

function toText(value: FormDataEntryValue | null): string | null {
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === "" ? null : trimmed;
}

/**
 * Ouvre (ou réutilise) la séance d'un jour donné et y envoie l'utilisateur.
 * Réutiliser plutôt que créer évite les doublons quand on revient dessus.
 */
export async function startSessionOnDay(formData: FormData) {
  const day = toText(formData.get("day")) ?? new Date().toISOString().slice(0, 10);

  const existing = await sql`
    select id from sessions where performed_on = ${day}::date order by id desc limit 1
  `;

  const id = existing[0]
    ? Number(existing[0].id)
    : Number(
        (
          await sql`insert into sessions (performed_on) values (${day}::date) returning id`
        )[0].id,
      );

  revalidatePath("/");
  redirect(`/seance/${id}`);
}

export async function createSessionOn(formData: FormData) {
  const day = toText(formData.get("performed_on")) ?? new Date().toISOString().slice(0, 10);
  const rows = await sql`insert into sessions (performed_on) values (${day}::date) returning id`;
  revalidatePath("/");
  redirect(`/seance/${Number(rows[0].id)}`);
}

export async function updateSessionMeta(formData: FormData) {
  const id = toInt(formData.get("session_id"));
  if (id === null) return;

  const title = toText(formData.get("title"));
  const notes = toText(formData.get("notes"));
  const day = toText(formData.get("performed_on"));

  await sql`
    update sessions
    set title = ${title},
        notes = ${notes},
        performed_on = coalesce(${day}::date, performed_on)
    where id = ${id}
  `;
  revalidatePath(`/seance/${id}`);
  revalidatePath("/");
}

export async function deleteSession(formData: FormData) {
  const id = toInt(formData.get("session_id"));
  if (id === null) return;

  await sql`delete from sessions where id = ${id}`;
  revalidatePath("/");
  revalidatePath("/historique");
  redirect("/");
}


/**
 * Coche les habitudes marquées « auto » dès qu'une série est saisie ce
 * jour-là. On n'écrase jamais une saisie existante : si la journée a été
 * marquée à la main, même en échec, c'est ce choix qui prime.
 */
async function autoCheckHabitsForSession(sessionId: number) {
  await sql`
    insert into habit_logs (habit_id, day, done)
    select h.id, s.performed_on, true
    from habits h
    cross join sessions s
    where s.id = ${sessionId}
      and h.auto_from_session = true
      and h.is_archived = false
    on conflict (habit_id, day) do nothing
  `;
}

/**
 * Ajoute une série. Seuls les champs qui ont un sens pour le type d'exercice
 * sont enregistrés, pour éviter des lignes à moitié remplies.
 */
export async function addSet(formData: FormData) {
  const sessionId = toInt(formData.get("session_id"));
  const exerciseId = toInt(formData.get("exercise_id"));
  if (sessionId === null || exerciseId === null) return;

  const rows = await sql`select kind from exercises where id = ${exerciseId}`;
  const kind = rows[0]?.kind as ExerciseKind | undefined;
  if (!kind) return;

  const reps = kind === "reps" ? toInt(formData.get("reps")) : null;
  const weight = kind === "reps" ? toFloat(formData.get("weight_kg")) : null;
  const distance = kind === "distance" ? toFloat(formData.get("distance_km")) : null;

  // Minutes côté interface, secondes en base : plus lisible pour les longs efforts.
  const minutes = toFloat(formData.get("duration_min"));
  const seconds =
    kind === "hold"
      ? toInt(formData.get("duration_sec"))
      : kind === "distance" && minutes !== null
        ? Math.round(minutes * 60)
        : null;

  const posRows = await sql`
    select coalesce(max(position), 0) + 1 as next from workout_sets where session_id = ${sessionId}
  `;

  await sql`
    insert into workout_sets (session_id, exercise_id, position, reps, weight_kg, duration_sec, distance_km)
    values (${sessionId}, ${exerciseId}, ${Number(posRows[0].next)}, ${reps}, ${weight}, ${seconds}, ${distance})
  `;
  await autoCheckHabitsForSession(sessionId);
  revalidatePath(`/seance/${sessionId}`);
  revalidatePath("/");
}

/** "Refaire la même série" : duplique une ligne existante à la fin de la séance. */
export async function repeatSet(formData: FormData) {
  const setId = toInt(formData.get("set_id"));
  if (setId === null) return;

  const rows = await sql`
    insert into workout_sets (session_id, exercise_id, position, reps, weight_kg, duration_sec, distance_km)
    select session_id, exercise_id,
           (select coalesce(max(position), 0) + 1 from workout_sets w2 where w2.session_id = w.session_id),
           reps, weight_kg, duration_sec, distance_km
    from workout_sets w
    where id = ${setId}
    returning session_id
  `;
  if (rows[0]) {
    await autoCheckHabitsForSession(Number(rows[0].session_id));
    revalidatePath(`/seance/${Number(rows[0].session_id)}`);
    revalidatePath("/");
  }
}

export async function deleteSet(formData: FormData) {
  const setId = toInt(formData.get("set_id"));
  if (setId === null) return;

  const rows = await sql`delete from workout_sets where id = ${setId} returning session_id`;
  if (rows[0]) {
    revalidatePath(`/seance/${Number(rows[0].session_id)}`);
    revalidatePath("/");
  }
}

export async function createExercise(formData: FormData) {
  const name = toText(formData.get("name"));
  const category = toText(formData.get("category")) ?? "push";
  const kind = (toText(formData.get("kind")) ?? "reps") as ExerciseKind;
  const supportsWeight = formData.get("supports_weight") !== null;
  const emoji = toText(formData.get("emoji"));
  if (!name) return;

  await sql`
    insert into exercises (name, category, kind, supports_weight, emoji)
    values (${name}, ${category}, ${kind}, ${supportsWeight}, ${emoji})
    on conflict (name) do nothing
  `;
  revalidatePath("/reglages");
  revalidatePath("/");
}

/** On archive au lieu de supprimer : les séances passées gardent leur historique. */
export async function toggleExerciseArchived(formData: FormData) {
  const id = toInt(formData.get("exercise_id"));
  if (id === null) return;

  await sql`update exercises set is_archived = not is_archived where id = ${id}`;
  revalidatePath("/reglages");
  revalidatePath("/");
}

// ── Habitudes ────────────────────────────────────────────────────────────────

/**
 * Marque une habitude pour un jour. `status` vaut « win » (tenue), « miss »
 * (ratée) ou « clear » pour revenir à « non renseigné ».
 */
export async function setHabitStatus(formData: FormData) {
  const habitId = toInt(formData.get("habit_id"));
  const status = toText(formData.get("status"));
  const day = toText(formData.get("day")) ?? new Date().toISOString().slice(0, 10);
  if (habitId === null || status === null) return;

  if (status === "clear") {
    await sql`delete from habit_logs where habit_id = ${habitId} and day = ${day}::date`;
  } else {
    await sql`
      insert into habit_logs (habit_id, day, done)
      values (${habitId}, ${day}::date, ${status === "win"})
      on conflict (habit_id, day) do update set done = excluded.done
    `;
  }
  revalidatePath("/");
  revalidatePath("/stats");
}

export async function createHabit(formData: FormData) {
  const name = toText(formData.get("name"));
  const kind = toText(formData.get("kind")) === "avoid" ? "avoid" : "good";
  const group = toText(formData.get("group_name"));
  const emoji = toText(formData.get("emoji"));
  if (!name) return;

  await sql`
    insert into habits (name, kind, group_name, emoji)
    values (${name}, ${kind}, ${group}, ${emoji})
    on conflict (name) do nothing
  `;
  revalidatePath("/reglages");
  revalidatePath("/");
}

/**
 * Un seul formulaire par habitude dans les réglages : nom, groupe, emoji,
 * objectif et cochage automatique partent ensemble. Renommer compte — les
 * habitudes « Projet 1/2/3 » sont là pour être adaptées.
 */
export async function updateHabitFromSettings(formData: FormData) {
  const id = toInt(formData.get("habit_id"));
  const name = toText(formData.get("name"));
  if (id === null || !name) return;

  const group = toText(formData.get("group_name"));
  const emoji = toText(formData.get("emoji"));
  const target = Math.min(7, Math.max(0, toInt(formData.get("target_per_week")) ?? 0));
  const auto = formData.get("auto_from_session") !== null;

  await sql`
    update habits
    set name = ${name}, group_name = ${group}, emoji = ${emoji},
        target_per_week = ${target}, auto_from_session = ${auto}
    where id = ${id}
  `;
  revalidatePath("/reglages");
  revalidatePath("/");
  revalidatePath("/stats");
}

/** Archiver plutôt que supprimer : l'historique des jours tenus reste lisible. */
export async function toggleHabitArchived(formData: FormData) {
  const id = toInt(formData.get("habit_id"));
  if (id === null) return;

  await sql`update habits set is_archived = not is_archived where id = ${id}`;
  revalidatePath("/reglages");
  revalidatePath("/");
  revalidatePath("/stats");
}

/** Suppression définitive, avec les jours enregistrés (cascade). */
export async function deleteHabit(formData: FormData) {
  const id = toInt(formData.get("habit_id"));
  if (id === null) return;

  await sql`delete from habits where id = ${id}`;
  revalidatePath("/reglages");
  revalidatePath("/");
  revalidatePath("/stats");
}

// ── Accès ────────────────────────────────────────────────────────────────────

export async function signIn(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const suite = toText(formData.get("suite")) ?? "/";
  // On n'accepte qu'un chemin interne : une URL absolue ferait de cette page
  // une redirection ouverte vers n'importe quel site.
  const target = suite.startsWith("/") && !suite.startsWith("//") ? suite : "/";

  if (!(await checkPassword(password))) {
    redirect(`/connexion?erreur=1&suite=${encodeURIComponent(target)}`);
  }

  const token = await createToken();
  if (token) {
    (await cookies()).set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: MAX_AGE_SECONDS,
      path: "/",
    });
  }
  redirect(target);
}

export async function signOut() {
  (await cookies()).delete(COOKIE_NAME);
  redirect("/connexion");
}

// ── Objectifs ────────────────────────────────────────────────────────────────

const GOAL_KEYS = [
  "sessions_per_week",
  "km_per_week",
  "reps_per_week",
  "hold_min_per_week",
] as const;

export async function updateGoals(formData: FormData) {
  for (const key of GOAL_KEYS) {
    const target = toFloat(formData.get(key));
    if (target === null) continue;
    await sql`
      insert into goals (key, target, updated_at)
      values (${key}, ${Math.max(0, target)}, now())
      on conflict (key) do update set target = excluded.target, updated_at = now()
    `;
  }
  revalidatePath("/reglages");
  revalidatePath("/stats");
  revalidatePath("/");
}

