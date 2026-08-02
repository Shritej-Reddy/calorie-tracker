import { prisma } from "@/lib/prisma";

/**
 * Picks a meal plan matching the given goal, favoring plans that haven't
 * been suggested recently (oldest lastSuggestedAt first, nulls first).
 * Returns null if no plans exist for the goal.
 */
export async function suggestMealPlan(goal: string, excludeId?: number) {
  const candidates = await prisma.mealPlan.findMany({
    where: { goal, ...(excludeId ? { id: { not: excludeId } } : {}) },
    orderBy: [{ lastSuggestedAt: { sort: "asc", nulls: "first" } }, { id: "asc" }],
  });

  if (candidates.length > 0) return candidates[0];

  // fall back to including the excluded plan if it's the only one for this goal
  if (excludeId) {
    return prisma.mealPlan.findFirst({ where: { goal } });
  }

  return null;
}
