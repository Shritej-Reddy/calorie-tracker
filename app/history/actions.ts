"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parseDateInput } from "@/lib/dates";

export async function logWeight(formData: FormData) {
  const dateInput = String(formData.get("date"));
  const weightKg = Number(formData.get("weightKg"));

  if (!Number.isFinite(weightKg) || weightKg <= 0) throw new Error("Invalid weight");

  await prisma.weightLog.create({
    data: { date: parseDateInput(dateInput), weightKg },
  });

  revalidatePath("/history");
}

export async function deleteWeightLog(formData: FormData) {
  const id = Number(formData.get("id"));
  await prisma.weightLog.delete({ where: { id } });
  revalidatePath("/history");
}
