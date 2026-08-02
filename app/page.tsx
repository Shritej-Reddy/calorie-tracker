import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MEAL_SLOTS, calculateTargets, type ActivityLevel, type Goal, type MealSlot, type Sex } from "@/lib/nutrition";
import { todayDate, formatDateLabel } from "@/lib/dates";
import { entryLabel, entryMacros, sumMacros } from "@/lib/log";
import { suggestMealPlan } from "@/lib/mealPlans";
import { logFoodEntry, logManualEntry, deleteLogEntry, applyPlanToToday } from "./actions";

const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ excludePlan?: string }>;
}) {
  const { excludePlan } = await searchParams;
  const date = todayDate();

  const [profile, foods, entries] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.food.findMany({ orderBy: { name: "asc" } }),
    prisma.logEntry.findMany({ where: { date }, include: { food: true } }),
  ]);

  if (!profile) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-semibold">{formatDateLabel(date)}</h1>
        <p className="text-sm text-zinc-500">
          Set up your{" "}
          <Link href="/profile" className="underline">
            profile
          </Link>{" "}
          first to see your daily targets.
        </p>
      </div>
    );
  }

  const targets = calculateTargets(
    {
      sex: profile.sex as Sex,
      age: profile.age,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      activityLevel: profile.activityLevel as ActivityLevel,
    },
    profile.currentGoal as Goal
  );

  const totals = sumMacros(entries.map(entryMacros));

  const suggestedPlan = await suggestMealPlan(
    profile.currentGoal,
    excludePlan ? Number(excludePlan) : undefined
  );

  const entriesBySlot = MEAL_SLOTS.map((slot) => ({
    slot,
    entries: entries.filter((e) => e.mealSlot === slot),
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">{formatDateLabel(date)}</h1>
        <p className="text-sm text-zinc-500">Goal: {profile.currentGoal.replace("_", " ")}</p>
      </div>

      <div className="card">
        <h2 className="mb-2 text-sm font-medium text-zinc-500">Today&apos;s totals</h2>
        <div className="flex flex-col gap-2">
          <ProgressRow label="Calories" value={totals.calories} target={targets.calories} unit="" />
          <ProgressRow label="Protein" value={totals.protein} target={targets.proteinG} unit="g" />
          <ProgressRow label="Carbs" value={totals.carbs} target={targets.carbsG} unit="g" />
          <ProgressRow label="Fat" value={totals.fat} target={targets.fatG} unit="g" />
        </div>
      </div>

      {suggestedPlan && (
        <div className="card flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium text-zinc-500">Suggested plan for today</h2>
            <div className="font-medium">{suggestedPlan.name}</div>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/?excludePlan=${suggestedPlan.id}`}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Shuffle
            </Link>
            <form action={applyPlanToToday}>
              <input type="hidden" name="mealPlanId" value={suggestedPlan.id} />
              <button
                type="submit"
                className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                Apply to today
              </button>
            </form>
          </div>
        </div>
      )}

      {entriesBySlot.map(({ slot, entries: slotEntries }) => (
        <div key={slot} className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-zinc-500">{MEAL_SLOT_LABELS[slot]}</h2>

          {slotEntries.map((entry) => {
            const macros = entryMacros(entry);
            return (
              <div key={entry.id} className="card flex items-center justify-between">
                <div>
                  <div className="font-medium">{entryLabel(entry)}</div>
                  <div className="text-xs text-zinc-500">
                    {Math.round(macros.calories)} kcal · P{Math.round(macros.protein)}g C
                    {Math.round(macros.carbs)}g F{Math.round(macros.fat)}g
                  </div>
                </div>
                <form action={deleteLogEntry}>
                  <input type="hidden" name="id" value={entry.id} />
                  <button
                    type="submit"
                    className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                  >
                    Remove
                  </button>
                </form>
              </div>
            );
          })}

          <details className="card">
            <summary className="cursor-pointer text-sm font-medium text-zinc-500">
              Add to {MEAL_SLOT_LABELS[slot].toLowerCase()}
            </summary>

            <div className="mt-3 flex flex-col gap-4">
              {foods.length > 0 && (
                <form action={logFoodEntry} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="mealSlot" value={slot} />
                  <select name="foodId" required className="input">
                    {foods.map((food) => (
                      <option key={food.id} value={food.id}>
                        {food.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    name="quantity"
                    step="0.1"
                    min={0}
                    defaultValue={1}
                    required
                    className="input w-24"
                  />
                  <button
                    type="submit"
                    className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Add from library
                  </button>
                </form>
              )}

              <form action={logManualEntry} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="mealSlot" value={slot} />
                <input name="manualName" placeholder="Name" required className="input" />
                <input name="manualCalories" type="number" min={0} placeholder="kcal" required className="input w-24" />
                <input name="manualProtein" type="number" min={0} placeholder="P (g)" className="input w-20" />
                <input name="manualCarbs" type="number" min={0} placeholder="C (g)" className="input w-20" />
                <input name="manualFat" type="number" min={0} placeholder="F (g)" className="input w-20" />
                <button
                  type="submit"
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  Add manual
                </button>
              </form>
            </div>
          </details>
        </div>
      ))}
    </div>
  );
}

function ProgressRow({
  label,
  value,
  target,
  unit,
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
}) {
  const pct = target > 0 ? Math.min((value / target) * 100, 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-zinc-500">
          {Math.round(value)}
          {unit} / {Math.round(target)}
          {unit}
        </span>
      </div>
      <div className="mt-1 h-2 w-full rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className="h-2 rounded-full bg-zinc-900 dark:bg-zinc-100"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
