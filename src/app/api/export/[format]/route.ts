import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Export complet des données. Protégé comme le reste par `proxy.ts` : cette
 * route rendrait sinon tout le suivi lisible sans mot de passe.
 *
 * - `json` : tout, dans un seul fichier restaurable.
 * - `seances.csv` / `habitudes.csv` : à ouvrir dans un tableur.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ format: string }> },
) {
  const { format } = await params;
  const stamp = new Date().toISOString().slice(0, 10);

  if (format === "json") {
    const [exercises, sessions, sets, habits, logs, goals] = await Promise.all([
      sql`select * from exercises order by id`,
      sql`select id, performed_on::text as performed_on, title, notes from sessions order by id`,
      sql`select * from workout_sets order by id`,
      sql`select * from habits order by id`,
      sql`select id, habit_id, day::text as day, done from habit_logs order by id`,
      sql`select key, target from goals order by key`,
    ]);

    return json(
      { exported_at: new Date().toISOString(), exercises, sessions, sets, habits, logs, goals },
      `suivi-${stamp}.json`,
    );
  }

  if (format === "seances.csv") {
    const rows = await sql`
      select s.performed_on::text as jour, coalesce(s.title, '') as seance,
             e.name as exercice, e.category as categorie, e.kind as mesure,
             ws.reps, ws.weight_kg as lest_kg, ws.duration_sec as duree_s,
             ws.distance_km as distance_km
      from workout_sets ws
      join sessions s on s.id = ws.session_id
      join exercises e on e.id = ws.exercise_id
      order by s.performed_on, ws.position, ws.id
    `;
    return csv(rows, `seances-${stamp}.csv`);
  }

  if (format === "habitudes.csv") {
    const rows = await sql`
      select l.day::text as jour, h.name as habitude, h.kind as type,
             coalesce(h.group_name, '') as groupe,
             case when l.done then 'tenue' else 'ratee' end as statut
      from habit_logs l
      join habits h on h.id = l.habit_id
      order by l.day desc, h.sort_order
    `;
    return csv(rows, `habitudes-${stamp}.csv`);
  }

  return new Response("Format inconnu. Utilise json, seances.csv ou habitudes.csv.", {
    status: 404,
  });
}

function json(payload: unknown, filename: string): Response {
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}

/** Échappement CSV : guillemets doublés, champ cité dès qu'il contient un séparateur. */
function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",;\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function csv(rows: Record<string, unknown>[], filename: string): Response {
  const header = rows[0] ? Object.keys(rows[0]) : [];
  const lines = [
    header.join(";"),
    ...rows.map((row) => header.map((key) => cell(row[key])).join(";")),
  ];
  // BOM : sans lui, Excel lit les accents de travers.
  return new Response(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}
