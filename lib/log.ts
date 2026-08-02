import type { Food, LogEntry } from "@/app/generated/prisma/client";

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function entryMacros(entry: LogEntry & { food: Food | null }): Macros {
  if (entry.food) {
    return {
      calories: entry.food.caloriesPerServing * entry.quantity,
      protein: entry.food.protein * entry.quantity,
      carbs: entry.food.carbs * entry.quantity,
      fat: entry.food.fat * entry.quantity,
    };
  }
  return {
    calories: entry.manualCalories ?? 0,
    protein: entry.manualProtein ?? 0,
    carbs: entry.manualCarbs ?? 0,
    fat: entry.manualFat ?? 0,
  };
}

export function sumMacros(entries: Macros[]): Macros {
  return entries.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function entryLabel(entry: LogEntry & { food: Food | null }): string {
  return entry.food?.name ?? entry.manualName ?? "Unknown";
}
