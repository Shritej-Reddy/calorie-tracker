"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

function num(formData: FormData, key: string): number {
  const value = Number(formData.get(key));
  if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid ${key}`);
  return value;
}

export async function createFood(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");

  await prisma.food.create({
    data: {
      name,
      servingSize: num(formData, "servingSize"),
      servingUnit: String(formData.get("servingUnit") ?? "g"),
      caloriesPerServing: num(formData, "caloriesPerServing"),
      protein: num(formData, "protein"),
      carbs: num(formData, "carbs"),
      fat: num(formData, "fat"),
    },
  });

  revalidatePath("/foods");
}

export async function deleteFood(formData: FormData) {
  const id = Number(formData.get("id"));
  await prisma.food.delete({ where: { id } });
  revalidatePath("/foods");
}
