"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

/** Ouvre (ou réutilise) la séance du jour et y envoie l'utilisateur. */
export async function startTodaySession() {
  const today = new Date().toISOString().slice(0, 10);
  const existing = await sql`
    select id from sessions where performed_on = ${today} order by id desc limit 1
  `;

  const id = existing[0]
    ? Number(existing[0].id)
    : Number(
        (
          await sql`insert into sessions (performed_on) values (${today}) returning id`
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
  revalidatePath("/exercices");
  revalidatePath("/");
}

/** On archive au lieu de supprimer : les séances passées gardent leur historique. */
export async function toggleExerciseArchived(formData: FormData) {
  const id = toInt(formData.get("exercise_id"));
  if (id === null) return;

  await sql`update exercises set is_archived = not is_archived where id = ${id}`;
  revalidatePath("/exercices");
  revalidatePath("/");
}
