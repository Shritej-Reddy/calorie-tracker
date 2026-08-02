"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { GOALS, MEAL_SLOTS, type Goal, type MealSlot } from "@/lib/nutrition";

export async function createMealPlan(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const goal = String(formData.get("goal"));
  if (!name) throw new Error("Name is required");
  if (!GOALS.includes(goal as Goal)) throw new Error("Invalid goal");

  await prisma.mealPlan.create({ data: { name, goal } });
  revalidatePath("/meal-plans");
}

export async function deleteMealPlan(formData: FormData) {
  const id = Number(formData.get("id"));
  await prisma.mealPlan.delete({ where: { id } });
  revalidatePath("/meal-plans");
}

export async function addMealPlanItem(formData: FormData) {
  const mealPlanId = Number(formData.get("mealPlanId"));
  const foodId = Number(formData.get("foodId"));
  const mealSlot = String(formData.get("mealSlot"));
  const quantity = Number(formData.get("quantity"));

  if (!MEAL_SLOTS.includes(mealSlot as MealSlot)) throw new Error("Invalid meal slot");
  if (!Number.isFinite(quantity) || quantity <= 0) throw new Error("Invalid quantity");

  await prisma.mealPlanItem.create({
    data: { mealPlanId, foodId, mealSlot, quantity },
  });
  revalidatePath("/meal-plans");
}

export async function deleteMealPlanItem(formData: FormData) {
  const id = Number(formData.get("id"));
  await prisma.mealPlanItem.delete({ where: { id } });
  revalidatePath("/meal-plans");
}
