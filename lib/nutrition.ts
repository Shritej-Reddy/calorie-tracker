export const SEXES = ["male", "female"] as const;
export type Sex = (typeof SEXES)[number];

export const ACTIVITY_LEVELS = [
  "sedentary",
  "light",
  "moderate",
  "active",
  "very_active",
] as const;
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];

export const GOALS = ["cut", "bulk", "lean_bulk"] as const;
export type Goal = (typeof GOALS)[number];

export const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "snack"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

// calorie adjustment vs. TDEE, protein per kg bodyweight, fraction of calories from fat
const GOAL_PARAMS: Record<
  Goal,
  { calorieMultiplier: number; proteinPerKg: number; fatFraction: number }
> = {
  cut: { calorieMultiplier: 0.8, proteinPerKg: 2.2, fatFraction: 0.25 },
  lean_bulk: { calorieMultiplier: 1.1, proteinPerKg: 2.0, fatFraction: 0.25 },
  bulk: { calorieMultiplier: 1.15, proteinPerKg: 1.8, fatFraction: 0.25 },
};

export interface ProfileStats {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

/** Mifflin-St Jeor basal metabolic rate, in kcal/day. */
export function calculateBmr({ sex, age, heightCm, weightKg }: ProfileStats): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

/** Total daily energy expenditure, in kcal/day. */
export function calculateTdee(stats: ProfileStats): number {
  return calculateBmr(stats) * ACTIVITY_MULTIPLIERS[stats.activityLevel];
}

/** Daily calorie and macro targets for the given goal. */
export function calculateTargets(stats: ProfileStats, goal: Goal): MacroTargets {
  const tdee = calculateTdee(stats);
  const { calorieMultiplier, proteinPerKg, fatFraction } = GOAL_PARAMS[goal];

  const calories = tdee * calorieMultiplier;
  const proteinG = proteinPerKg * stats.weightKg;
  const fatG = (calories * fatFraction) / 9;
  const remainingCalories = calories - proteinG * 4 - fatG * 9;
  const carbsG = Math.max(remainingCalories, 0) / 4;

  return {
    calories: Math.round(calories),
    proteinG: Math.round(proteinG),
    carbsG: Math.round(carbsG),
    fatG: Math.round(fatG),
  };
}
