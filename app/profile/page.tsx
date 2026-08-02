import { prisma } from "@/lib/prisma";
import {
  ACTIVITY_LEVELS,
  GOALS,
  SEXES,
  calculateTargets,
  type ActivityLevel,
  type Goal,
  type Sex,
} from "@/lib/nutrition";
import { saveProfile } from "./actions";

const GOAL_LABELS: Record<Goal, string> = {
  cut: "Cut (fat loss)",
  bulk: "Bulk (muscle gain)",
  lean_bulk: "Lean bulk (slow, controlled gain)",
};

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (little to no exercise)",
  light: "Light (exercise 1-3 days/week)",
  moderate: "Moderate (exercise 3-5 days/week)",
  active: "Active (exercise 6-7 days/week)",
  very_active: "Very active (hard exercise + physical job)",
};

export default async function ProfilePage() {
  const profile = await prisma.profile.findFirst();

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

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-semibold">Profile & Targets</h1>

      {targets && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 text-sm font-medium text-zinc-500">
            Current daily targets ({GOAL_LABELS[profile!.currentGoal as Goal]})
          </h2>
          <div className="grid grid-cols-4 gap-4 text-center">
            <Stat label="Calories" value={`${targets.calories}`} />
            <Stat label="Protein" value={`${targets.proteinG}g`} />
            <Stat label="Carbs" value={`${targets.carbsG}g`} />
            <Stat label="Fat" value={`${targets.fatG}g`} />
          </div>
        </div>
      )}

      <form action={saveProfile} className="flex flex-col gap-4">
        <Field label="Sex">
          <select
            name="sex"
            defaultValue={profile?.sex ?? "male"}
            className="input"
          >
            {SEXES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Age">
          <input
            type="number"
            name="age"
            min={1}
            defaultValue={profile?.age ?? ""}
            required
            className="input"
          />
        </Field>

        <Field label="Height (cm)">
          <input
            type="number"
            name="heightCm"
            min={1}
            step="0.1"
            defaultValue={profile?.heightCm ?? ""}
            required
            className="input"
          />
        </Field>

        <Field label="Weight (kg)">
          <input
            type="number"
            name="weightKg"
            min={1}
            step="0.1"
            defaultValue={profile?.weightKg ?? ""}
            required
            className="input"
          />
        </Field>

        <Field label="Activity level">
          <select
            name="activityLevel"
            defaultValue={profile?.activityLevel ?? "moderate"}
            className="input"
          >
            {ACTIVITY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {ACTIVITY_LABELS[level]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Goal">
          <select
            name="currentGoal"
            defaultValue={profile?.currentGoal ?? "lean_bulk"}
            className="input"
          >
            {GOALS.map((goal) => (
              <option key={goal} value={goal}>
                {GOAL_LABELS[goal]}
              </option>
            ))}
          </select>
        </Field>

        <button
          type="submit"
          className="mt-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Save profile
        </button>
      </form>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-zinc-500">{label}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
      {children}
    </label>
  );
}
