import Link from "next/link";
import { createSessionOn } from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { formatDay, formatDuration, formatKm } from "@/lib/format";
import { getSessionSummaries } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const sessions = await getSessionSummaries(100);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Historique</h1>

      <form action={createSessionOn} className="flex gap-2">
        <input
          type="date"
          name="performed_on"
          defaultValue={new Date().toISOString().slice(0, 10)}
          className="flex-1 rounded-xl border border-line bg-panel px-3 py-2.5 text-base text-white"
        />
        <SubmitButton
          pendingLabel="…"
          className="shrink-0 rounded-xl border border-line px-4 text-sm font-semibold active:bg-panel"
        >
          ＋ Séance
        </SubmitButton>
      </form>

      {sessions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Aucune séance enregistrée.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sessions.map((session) => (
            <li key={session.id}>
              <Link
                href={`/seance/${session.id}`}
                className="block rounded-2xl border border-line bg-panel px-4 py-3 active:bg-panel-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">
                    {session.title ?? formatDay(session.performed_on)}
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {session.performed_on.split("-").reverse().join("/")}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {session.exercise_names.join(" · ") || "séance vide"}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted tabular-nums">
                  <span>{session.set_count} séries</span>
                  {session.total_reps > 0 && <span>{session.total_reps} reps</span>}
                  {session.total_hold_sec > 0 && (
                    <span>{formatDuration(session.total_hold_sec)} de tenue</span>
                  )}
                  {session.total_km > 0 && <span>{formatKm(session.total_km)}</span>}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
