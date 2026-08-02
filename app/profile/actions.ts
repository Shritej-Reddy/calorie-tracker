"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ACTIVITY_LEVELS, GOALS, SEXES, type ActivityLevel, type Goal, type Sex } from "@/lib/nutrition";

export async function saveProfile(formData: FormData) {
  const sex = String(formData.get("sex"));
  const age = Number(formData.get("age"));
  const heightCm = Number(formData.get("heightCm"));
  const weightKg = Number(formData.get("weightKg"));
  const activityLevel = String(formData.get("activityLevel"));
  const currentGoal = String(formData.get("currentGoal"));

  if (!SEXES.includes(sex as Sex)) throw new Error("Invalid sex");
  if (!ACTIVITY_LEVELS.includes(activityLevel as ActivityLevel))
    throw new Error("Invalid activity level");
  if (!GOALS.includes(currentGoal as Goal)) throw new Error("Invalid goal");
  if (!Number.isFinite(age) || age <= 0) throw new Error("Invalid age");
  if (!Number.isFinite(heightCm) || heightCm <= 0) throw new Error("Invalid height");
  if (!Number.isFinite(weightKg) || weightKg <= 0) throw new Error("Invalid weight");

  const existing = await prisma.profile.findFirst();

  if (existing) {
    await prisma.profile.update({
      where: { id: existing.id },
      data: { sex, age, heightCm, weightKg, activityLevel, currentGoal },
    });
  } else {
    await prisma.profile.create({
      data: { sex, age, heightCm, weightKg, activityLevel, currentGoal },
    });
  }

  revalidatePath("/profile");
  revalidatePath("/");
  revalidatePath("/history");
}
