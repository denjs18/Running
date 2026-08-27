import Link from "next/link";
import { notFound } from "next/navigation";
import { SetLogger } from "@/components/SetLogger";
import { SessionSets } from "@/components/SessionSets";
import { SubmitButton } from "@/components/SubmitButton";
import { deleteSession, updateSessionMeta } from "@/lib/actions";
import { formatDay, formatDuration, formatKm } from "@/lib/format";
import {
  getExercises,
  getFrequentExerciseIds,
  getLastSetPerExercise,
  getSession,
  getSessionSets,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sessionId = Number.parseInt(id, 10);
  if (!Number.isFinite(sessionId)) notFound();

  const [session, sets, exercises, frequentIds, lastValues] = await Promise.all([
    getSession(sessionId),
    getSessionSets(sessionId),
    getExercises(),
    getFrequentExerciseIds(8),
    getLastSetPerExercise(),
  ]);

  if (!session) notFound();

  const totals = sets.reduce(
    (acc, set) => ({
      reps: acc.reps + (set.reps ?? 0),
      hold: acc.hold + (set.kind === "hold" ? (set.duration_sec ?? 0) : 0),
      km: acc.km + (set.distance_km ?? 0),
    }),
    { reps: 0, hold: 0, km: 0 },
  );

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <Link href="/" className="text-sm text-muted">
            ← Retour
          </Link>
          <h1 className="mt-1 text-2xl font-bold">
            {session.title ?? formatDay(session.performed_on)}
          </h1>
          <p className="text-sm text-muted">
            {sets.length} série{sets.length > 1 ? "s" : ""}
            {totals.reps > 0 && ` · ${totals.reps} reps`}
            {totals.hold > 0 && ` · ${formatDuration(totals.hold)}`}
            {totals.km > 0 && ` · ${formatKm(totals.km)}`}
          </p>
        </div>
      </header>

      <SetLogger
        sessionId={session.id}
        exercises={exercises}
        frequentIds={frequentIds}
        lastValues={lastValues}
      />

      <SessionSets sets={sets} />

      <details className="rounded-2xl border border-line bg-panel p-3">
        <summary className="cursor-pointer text-sm text-muted">
          Détails de la séance
        </summary>

        <form action={updateSessionMeta} className="mt-3 flex flex-col gap-3">
          <input type="hidden" name="session_id" value={session.id} />

          <label className="flex flex-col gap-1 text-xs text-muted">
            Date
            <input
              type="date"
              name="performed_on"
              defaultValue={session.performed_on}
              className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-muted">
            Titre
            <input
              name="title"
              defaultValue={session.title ?? ""}
              placeholder="Push + équilibre"
              className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-muted">
            Notes
            <textarea
              name="notes"
              rows={3}
              defaultValue={session.notes ?? ""}
              placeholder="Sensations, progrès, douleurs…"
              className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
            />
          </label>

          <SubmitButton
            pendingLabel="Enregistrement…"
            className="rounded-xl border border-line py-2.5 text-sm font-semibold active:bg-panel-2"
          >
            Enregistrer
          </SubmitButton>
        </form>

        <form action={deleteSession} className="mt-3 border-t border-line pt-3">
          <input type="hidden" name="session_id" value={session.id} />
          <SubmitButton
            pendingLabel="Suppression…"
            className="w-full rounded-xl py-2 text-sm text-red-400 active:bg-panel-2"
          >
            Supprimer la séance
          </SubmitButton>
        </form>
      </details>
    </div>
  );
}
