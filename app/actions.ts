"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { MEAL_SLOTS, type MealSlot } from "@/lib/nutrition";
import { todayDate } from "@/lib/dates";

function validMealSlot(value: FormDataEntryValue | null): MealSlot {
  const slot = String(value);
  if (!MEAL_SLOTS.includes(slot as MealSlot)) throw new Error("Invalid meal slot");
  return slot as MealSlot;
}

export async function logFoodEntry(formData: FormData) {
  const foodId = Number(formData.get("foodId"));
  const quantity = Number(formData.get("quantity"));
  const mealSlot = validMealSlot(formData.get("mealSlot"));

  if (!Number.isFinite(quantity) || quantity <= 0) throw new Error("Invalid quantity");

  await prisma.logEntry.create({
    data: { date: todayDate(), mealSlot, quantity, foodId },
  });

  revalidatePath("/");
  revalidatePath("/history");
}

export async function logManualEntry(formData: FormData) {
  const mealSlot = validMealSlot(formData.get("mealSlot"));
  const manualName = String(formData.get("manualName") ?? "").trim();
  const manualCalories = Number(formData.get("manualCalories"));
  const manualProtein = Number(formData.get("manualProtein") || 0);
  const manualCarbs = Number(formData.get("manualCarbs") || 0);
  const manualFat = Number(formData.get("manualFat") || 0);

  if (!manualName) throw new Error("Name is required");
  if (!Number.isFinite(manualCalories) || manualCalories < 0)
    throw new Error("Invalid calories");

  await prisma.logEntry.create({
    data: {
      date: todayDate(),
      mealSlot,
      quantity: 1,
      manualName,
      manualCalories,
      manualProtein,
      manualCarbs,
      manualFat,
    },
  });

  revalidatePath("/");
  revalidatePath("/history");
}

export async function deleteLogEntry(formData: FormData) {
  const id = Number(formData.get("id"));
  await prisma.logEntry.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/history");
}

export async function applyPlanToToday(formData: FormData) {
  const mealPlanId = Number(formData.get("mealPlanId"));

  const items = await prisma.mealPlanItem.findMany({ where: { mealPlanId } });
  const date = todayDate();

  await prisma.$transaction([
    ...items.map((item) =>
      prisma.logEntry.create({
        data: {
          date,
          mealSlot: item.mealSlot,
          quantity: item.quantity,
          foodId: item.foodId,
        },
      })
    ),
    prisma.mealPlan.update({
      where: { id: mealPlanId },
      data: { lastSuggestedAt: new Date() },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/history");
}
