import { prisma } from "@/lib/prisma";
import { calculateTargets, type ActivityLevel, type Goal, type Sex } from "@/lib/nutrition";
import { formatDateInput, formatDateLabel, todayDate } from "@/lib/dates";
import { entryMacros, sumMacros } from "@/lib/log";
import { logWeight, deleteWeightLog } from "./actions";

export default async function HistoryPage() {
  const [profile, entries, weightLogs] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.logEntry.findMany({
      include: { food: true },
      orderBy: { date: "desc" },
    }),
    prisma.weightLog.findMany({ orderBy: { date: "desc" }, take: 30 }),
  ]);

  const targets = profile
    ? calculateTargets(
        {
          sex: profile.sex as Sex,
          age: profile.age,
          heightCm: profile.heightCm,
          weightKg: profile.weightKg,
          activityLevel: profile.activityLevel as ActivityLevel,
        },
        profile.currentGoal as Goal
      )
    : null;

  const days = new Map<string, typeof entries>();
  for (const entry of entries) {
    const key = entry.date.toISOString();
    if (!days.has(key)) days.set(key, []);
    days.get(key)!.push(entry);
  }

  const dayRows = Array.from(days.entries())
    .map(([key, dayEntries]) => ({
      date: new Date(key),
      totals: sumMacros(dayEntries.map(entryMacros)),
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-semibold">History</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500">Weight log</h2>
        <form action={logWeight} className="card flex flex-wrap items-center gap-2">
          <input type="date" name="date" defaultValue={formatDateInput(todayDate())} required className="input" />
          <input
            type="number"
            name="weightKg"
            step="0.1"
            min={0}
            placeholder="Weight (kg)"
            required
            className="input w-32"
          />
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            Log weight
          </button>
        </form>

        {weightLogs.length === 0 && (
          <p className="text-sm text-zinc-500">No weight entries yet.</p>
        )}
        {weightLogs.map((log) => (
          <div key={log.id} className="card flex items-center justify-between">
            <span className="text-sm">{formatDateLabel(log.date)}</span>
            <span className="text-sm font-medium">{log.weightKg} kg</span>
            <form action={deleteWeightLog}>
              <input type="hidden" name="id" value={log.id} />
              <button
                type="submit"
                className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
              >
                Delete
              </button>
            </form>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500">Daily totals</h2>
        {dayRows.length === 0 && (
          <p className="text-sm text-zinc-500">No logged days yet.</p>
        )}
        {dayRows.map((row) => (
          <div key={row.date.toISOString()} className="card">
            <div className="flex items-center justify-between">
              <span className="font-medium">{formatDateLabel(row.date)}</span>
              <span className="text-sm text-zinc-500">
                {Math.round(row.totals.calories)} kcal
                {targets ? ` / ${targets.calories} kcal` : ""}
              </span>
            </div>
            <div className="mt-1 text-xs text-zinc-500">
              P{Math.round(row.totals.protein)}g · C{Math.round(row.totals.carbs)}g · F
              {Math.round(row.totals.fat)}g
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
