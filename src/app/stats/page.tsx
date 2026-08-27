import { BarStrip } from "@/components/BarStrip";
import { CategoryBars } from "@/components/CategoryBars";
import { GoalBars } from "@/components/GoalBars";
import { HabitGrid, HabitGridLegend } from "@/components/HabitGrid";
import { StatCard } from "@/components/StatCard";
import { formatDayShort, formatDuration, formatKm } from "@/lib/format";
import {
  getDailyVolume,
  getGoals,
  getHabitStats,
  getHabitWeekCounts,
  getPersonalRecords,
  getStreak,
  getTotalsSince,
  getVolumeByCategory,
  getWeekProgress,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const [week, month, daily, byCategory, records, streak, habits, goals, weekProgress, habitWeek] =
    await Promise.all([
      getTotalsSince(7),
      getTotalsSince(30),
      getDailyVolume(30),
      getVolumeByCategory(30),
      getPersonalRecords(),
      getStreak(),
      getHabitStats(30),
      getGoals(),
      getWeekProgress(),
      getHabitWeekCounts(),
    ]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-bold">Statistiques</h1>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold text-muted">Objectifs de la semaine</h2>
        <GoalBars goals={goals} progress={weekProgress} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted">Habitudes (30 j)</h2>
        {habits.length > 0 && <HabitGridLegend />}
        {habits.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            Aucune habitude suivie pour l&apos;instant.
          </p>
        ) : (
          habits.map((habit) => (
            <HabitGrid key={habit.id} habit={habit} weekWins={habitWeek[habit.id] ?? 0} />
          ))
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">Sport — 30 derniers jours</h2>
        <div className="grid grid-cols-2 gap-2">
          <StatCard
            label="Séances"
            value={String(month.sessions)}
            hint={`${week.sessions} cette semaine`}
          />
          <StatCard
            label="Répétitions"
            value={String(month.reps)}
            hint={`${week.reps} cette semaine`}
          />
          <StatCard
            label="Tenue totale"
            value={formatDuration(month.hold_sec)}
            hint="équilibre, gainage"
          />
          <StatCard
            label="Course"
            value={month.km > 0 ? formatKm(month.km) : "—"}
            hint={week.km > 0 ? `${formatKm(week.km)} cette semaine` : undefined}
          />
        </div>
        {streak > 0 && (
          <p className="mt-2 text-sm text-accent">
            🔥 Série en cours : {streak} jour{streak > 1 ? "s" : ""}
          </p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted">Volume au jour le jour</h2>
        <BarStrip
          title="Répétitions"
          bars={daily.map((d) => ({ day: d.day, value: d.reps }))}
          format={(v) => `${Math.round(v)} reps`}
        />
        <BarStrip
          title="Tenue (équilibre, gainage)"
          bars={daily.map((d) => ({ day: d.day, value: d.hold_sec }))}
          format={(v) => formatDuration(Math.round(v))}
        />
        <BarStrip
          title="Course à pied"
          bars={daily.map((d) => ({ day: d.day, value: d.km }))}
          format={(v) => formatKm(v)}
        />

        <details className="rounded-2xl border border-line bg-panel p-3">
          <summary className="cursor-pointer text-sm text-muted">
            Voir les chiffres en tableau
          </summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-xs text-muted">
                <tr>
                  <th className="py-1 text-left font-medium">Jour</th>
                  <th className="py-1 text-right font-medium">Reps</th>
                  <th className="py-1 text-right font-medium">Tenue</th>
                  <th className="py-1 text-right font-medium">Course</th>
                </tr>
              </thead>
              <tbody>
                {[...daily].reverse().map((d) => (
                  <tr key={d.day} className="border-t border-line">
                    <td className="py-1">{formatDayShort(d.day)}</td>
                    <td className="py-1 text-right">{d.reps || "—"}</td>
                    <td className="py-1 text-right">{formatDuration(d.hold_sec)}</td>
                    <td className="py-1 text-right">{d.km ? formatKm(d.km) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">
          Répartition des séries par catégorie (30 j)
        </h2>
        <CategoryBars rows={byCategory} />
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-muted">Records</h2>
        {records.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            Les records apparaîtront après ta première séance.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {records.map((record) => {
              const best =
                record.kind === "hold"
                  ? formatDuration(record.best_hold_sec)
                  : record.kind === "distance"
                    ? formatKm(record.best_km)
                    : `${record.best_reps ?? 0} reps${
                        record.best_weight ? ` · +${record.best_weight} kg` : ""
                      }`;
              return (
                <li
                  key={record.exercise_id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-panel px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      <span className="mr-1.5">{record.emoji ?? "•"}</span>
                      {record.name}
                    </p>
                    {record.last_done && (
                      <p className="text-xs text-muted">
                        dernière fois le {formatDayShort(record.last_done)}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-semibold text-accent tabular-nums">
                    {best}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
