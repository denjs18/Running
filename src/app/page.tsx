import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { SubmitButton } from "@/components/SubmitButton";
import { startTodaySession } from "@/lib/actions";
import { formatDay, formatDuration, formatKm } from "@/lib/format";
import { getSessionSummaries, getStreak, getTotalsSince } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [week, streak, recent] = await Promise.all([
    getTotalsSince(7),
    getStreak(),
    getSessionSummaries(5),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const todaySession = recent.find((s) => s.performed_on === today);

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold">Calisthénie</h1>
        <p className="text-sm text-muted">{formatDay(today)}</p>
      </header>

      <form action={startTodaySession}>
        <SubmitButton
          pendingLabel="Ouverture…"
          className="w-full rounded-2xl bg-accent py-4 text-lg font-bold text-ink active:brightness-90"
        >
          {todaySession ? "Continuer la séance du jour" : "＋ Nouvelle séance"}
        </SubmitButton>
      </form>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">Ces 7 derniers jours</h2>
        <div className="grid grid-cols-2 gap-2">
          <StatCard label="Séances" value={String(week.sessions)} />
          <StatCard label="Répétitions" value={String(week.reps)} />
          <StatCard label="Tenue" value={formatDuration(week.hold_sec)} hint="équilibre, gainage" />
          <StatCard label="Course" value={week.km > 0 ? formatKm(week.km) : "—"} />
        </div>
        {streak > 0 && (
          <p className="mt-2 text-sm text-accent">
            🔥 {streak} jour{streak > 1 ? "s" : ""} d&apos;affilée
          </p>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-muted">Dernières séances</h2>
          <Link href="/historique" className="text-sm text-accent">
            Tout voir
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
            Rien d&apos;enregistré pour l&apos;instant. Lance ta première séance !
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recent.map((session) => (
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
                      {session.set_count} série{session.set_count > 1 ? "s" : ""}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {session.exercise_names.length > 0
                      ? session.exercise_names.join(" · ")
                      : "séance vide"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
