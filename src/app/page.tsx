import Link from "next/link";
import { HabitChecklist } from "@/components/HabitChecklist";
import { StatCard } from "@/components/StatCard";
import { SubmitButton } from "@/components/SubmitButton";
import { startSessionOnDay } from "@/lib/actions";
import { formatDay, formatDuration, formatKm } from "@/lib/format";
import {
  getDayScore,
  getHabitStats,
  getHabitsForDay,
  getSessionSummaryForDay,
  getTotalsSince,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

function shiftDay(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ jour?: string }>;
}) {
  const { jour } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  // On accepte une date en query pour rattraper un jour oublié, jamais le futur.
  const day = jour && /^\d{4}-\d{2}-\d{2}$/.test(jour) && jour <= today ? jour : today;

  const [habits, score, session, week, stats] = await Promise.all([
    getHabitsForDay(day),
    getDayScore(day),
    getSessionSummaryForDay(day),
    getTotalsSince(7),
    getHabitStats(30),
  ]);

  const streaks = Object.fromEntries(stats.map((h) => [h.id, h.streak]));
  const isToday = day === today;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between gap-2">
        <Link
          href={`/?jour=${shiftDay(day, -1)}`}
          aria-label="Jour précédent"
          className="rounded-lg px-2 py-1 text-lg text-muted active:bg-panel"
        >
          ‹
        </Link>

        <div className="min-w-0 text-center">
          <h1 className="truncate text-xl font-bold capitalize">{formatDay(day)}</h1>
          <p className="text-xs text-muted tabular-nums">
            {score.logged === 0
              ? `${score.total} habitude${score.total > 1 ? "s" : ""} à renseigner`
              : `${score.wins}/${score.total} tenues`}
          </p>
        </div>

        {isToday ? (
          <span className="w-8" aria-hidden />
        ) : (
          <Link
            href={`/?jour=${shiftDay(day, 1)}`}
            aria-label="Jour suivant"
            className="rounded-lg px-2 py-1 text-lg text-muted active:bg-panel"
          >
            ›
          </Link>
        )}
      </header>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">Habitudes</h2>
        <HabitChecklist habits={habits} day={day} streaks={streaks} />
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">Séance</h2>
        {session ? (
          <Link
            href={`/seance/${session.id}`}
            className="block rounded-2xl border border-line bg-panel px-4 py-3 active:bg-panel-2"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold">
                {session.title ?? "Séance enregistrée"}
              </span>
              <span className="shrink-0 text-xs text-muted">
                {session.set_count} série{session.set_count > 1 ? "s" : ""}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-muted">
              {session.exercise_names.join(" · ") || "aucune série — appuie pour saisir"}
            </p>
          </Link>
        ) : (
          <form action={startSessionOnDay}>
            <input type="hidden" name="day" value={day} />
            <SubmitButton
              pendingLabel="Ouverture…"
              className="w-full rounded-2xl bg-accent py-4 text-lg font-bold text-ink active:brightness-90"
            >
              ＋ {isToday ? "Nouvelle séance" : "Ajouter une séance ce jour-là"}
            </SubmitButton>
          </form>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-muted">Ces 7 derniers jours</h2>
          <Link href="/stats" className="text-sm text-accent">
            Détail
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <StatCard label="Séances" value={String(week.sessions)} />
          <StatCard label="Répétitions" value={String(week.reps)} />
          <StatCard label="Tenue" value={formatDuration(week.hold_sec)} hint="équilibre, gainage" />
          <StatCard label="Course" value={week.km > 0 ? formatKm(week.km) : "—"} />
        </div>
      </section>
    </div>
  );
}
