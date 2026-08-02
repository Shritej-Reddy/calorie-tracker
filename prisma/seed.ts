import path from "node:path";
import { PrismaClient } from "../app/generated/prisma/client";

const dbPath = path.join(process.cwd(), "prisma", "dev.db");
const prisma = new PrismaClient({ datasourceUrl: `file:${dbPath}` });

// Macros per 100g (or 100ml for liquids), sourced from USDA FoodData Central
// (fdc.nal.usda.gov) SR Legacy / Foundation Foods entries.
const FOODS = [
  { name: "Chicken Breast (cooked, skinless)", unit: "g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: "Salmon (cooked)", unit: "g", calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: "Lean Ground Beef 90/10 (cooked)", unit: "g", calories: 217, protein: 26, carbs: 0, fat: 12 },
  { name: "Egg (whole)", unit: "g", calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
  { name: "Egg White", unit: "g", calories: 52, protein: 10.9, carbs: 0.7, fat: 0.2 },
  { name: "White Rice (cooked)", unit: "g", calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: "Brown Rice (cooked)", unit: "g", calories: 123, protein: 2.7, carbs: 26, fat: 1 },
  { name: "Oats (dry)", unit: "g", calories: 389, protein: 16.9, carbs: 66, fat: 6.9 },
  { name: "Sweet Potato (cooked)", unit: "g", calories: 90, protein: 2, carbs: 21, fat: 0.1 },
  { name: "Broccoli (cooked)", unit: "g", calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4 },
  { name: "Banana", unit: "g", calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: "Greek Yogurt (plain, nonfat)", unit: "g", calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { name: "Almonds", unit: "g", calories: 579, protein: 21, carbs: 22, fat: 50 },
  { name: "Peanut Butter", unit: "g", calories: 588, protein: 25, carbs: 20, fat: 50 },
  { name: "Olive Oil", unit: "ml", calories: 884, protein: 0, carbs: 0, fat: 100 },
  { name: "Whole Milk", unit: "ml", calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
  { name: "Whey Protein Powder", unit: "g", calories: 400, protein: 80, carbs: 8, fat: 6.5 },
  { name: "Black Beans (cooked)", unit: "g", calories: 132, protein: 8.9, carbs: 24, fat: 0.5 },
  { name: "Avocado", unit: "g", calories: 160, protein: 2, carbs: 9, fat: 15 },
  { name: "Spinach (raw)", unit: "g", calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { name: "Whole Wheat Bread", unit: "g", calories: 247, protein: 13, carbs: 41, fat: 3.4 },
  { name: "Tuna (canned in water)", unit: "g", calories: 116, protein: 26, carbs: 0, fat: 0.8 },
  { name: "Cottage Cheese (low fat)", unit: "g", calories: 72, protein: 12, carbs: 4, fat: 1 },
  { name: "Quinoa (cooked)", unit: "g", calories: 120, protein: 4.4, carbs: 21, fat: 1.9 },
] as const;

// Each item's quantity is a multiplier of the food's 100g/100ml serving.
const MEAL_PLANS = [
  {
    name: "Cut Day A",
    goal: "cut",
    items: [
      { food: "Oats (dry)", slot: "breakfast", qty: 0.5 },
      { food: "Greek Yogurt (plain, nonfat)", slot: "breakfast", qty: 2 },
      { food: "Chicken Breast (cooked, skinless)", slot: "lunch", qty: 1.5 },
      { food: "Brown Rice (cooked)", slot: "lunch", qty: 1 },
      { food: "Broccoli (cooked)", slot: "lunch", qty: 2 },
      { food: "Salmon (cooked)", slot: "dinner", qty: 1.5 },
      { food: "Sweet Potato (cooked)", slot: "dinner", qty: 1.5 },
      { food: "Spinach (raw)", slot: "dinner", qty: 1 },
      { food: "Almonds", slot: "snack", qty: 0.3 },
    ],
  },
  {
    name: "Cut Day B",
    goal: "cut",
    items: [
      { food: "Egg White", slot: "breakfast", qty: 2 },
      { food: "Whole Wheat Bread", slot: "breakfast", qty: 0.5 },
      { food: "Tuna (canned in water)", slot: "lunch", qty: 1.5 },
      { food: "Black Beans (cooked)", slot: "lunch", qty: 1 },
      { food: "Spinach (raw)", slot: "lunch", qty: 1 },
      { food: "Chicken Breast (cooked, skinless)", slot: "dinner", qty: 1.5 },
      { food: "Quinoa (cooked)", slot: "dinner", qty: 1.5 },
      { food: "Broccoli (cooked)", slot: "dinner", qty: 1 },
      { food: "Cottage Cheese (low fat)", slot: "snack", qty: 1 },
    ],
  },
  {
    name: "Bulk Day A",
    goal: "bulk",
    items: [
      { food: "Oats (dry)", slot: "breakfast", qty: 1 },
      { food: "Whole Milk", slot: "breakfast", qty: 2 },
      { food: "Banana", slot: "breakfast", qty: 2 },
      { food: "Peanut Butter", slot: "breakfast", qty: 0.3 },
      { food: "Lean Ground Beef 90/10 (cooked)", slot: "lunch", qty: 2 },
      { food: "White Rice (cooked)", slot: "lunch", qty: 2 },
      { food: "Avocado", slot: "lunch", qty: 1 },
      { food: "Salmon (cooked)", slot: "dinner", qty: 2 },
      { food: "Sweet Potato (cooked)", slot: "dinner", qty: 2 },
      { food: "Olive Oil", slot: "dinner", qty: 0.2 },
      { food: "Whey Protein Powder", slot: "snack", qty: 0.3 },
      { food: "Almonds", slot: "snack", qty: 0.5 },
    ],
  },
  {
    name: "Bulk Day B",
    goal: "bulk",
    items: [
      { food: "Egg (whole)", slot: "breakfast", qty: 3 },
      { food: "Whole Wheat Bread", slot: "breakfast", qty: 1 },
      { food: "Chicken Breast (cooked, skinless)", slot: "lunch", qty: 2 },
      { food: "Brown Rice (cooked)", slot: "lunch", qty: 2 },
      { food: "Olive Oil", slot: "lunch", qty: 0.15 },
      { food: "Lean Ground Beef 90/10 (cooked)", slot: "dinner", qty: 2 },
      { food: "Quinoa (cooked)", slot: "dinner", qty: 2 },
      { food: "Broccoli (cooked)", slot: "dinner", qty: 1 },
      { food: "Peanut Butter", slot: "snack", qty: 0.4 },
      { food: "Banana", slot: "snack", qty: 1 },
    ],
  },
  {
    name: "Lean Bulk Day A",
    goal: "lean_bulk",
    items: [
      { food: "Egg White", slot: "breakfast", qty: 3 },
      { food: "Oats (dry)", slot: "breakfast", qty: 0.7 },
      { food: "Banana", slot: "breakfast", qty: 1 },
      { food: "Chicken Breast (cooked, skinless)", slot: "lunch", qty: 2 },
      { food: "Brown Rice (cooked)", slot: "lunch", qty: 1.5 },
      { food: "Broccoli (cooked)", slot: "lunch", qty: 1.5 },
      { food: "Salmon (cooked)", slot: "dinner", qty: 1.5 },
      { food: "Sweet Potato (cooked)", slot: "dinner", qty: 1.5 },
      { food: "Spinach (raw)", slot: "dinner", qty: 1 },
      { food: "Greek Yogurt (plain, nonfat)", slot: "snack", qty: 2 },
      { food: "Almonds", slot: "snack", qty: 0.3 },
    ],
  },
  {
    name: "Lean Bulk Day B",
    goal: "lean_bulk",
    items: [
      { food: "Cottage Cheese (low fat)", slot: "breakfast", qty: 1.5 },
      { food: "Whole Wheat Bread", slot: "breakfast", qty: 1 },
      { food: "Tuna (canned in water)", slot: "lunch", qty: 2 },
      { food: "Quinoa (cooked)", slot: "lunch", qty: 1.5 },
      { food: "Avocado", slot: "lunch", qty: 0.5 },
      { food: "Chicken Breast (cooked, skinless)", slot: "dinner", qty: 1.5 },
      { food: "White Rice (cooked)", slot: "dinner", qty: 1.5 },
      { food: "Broccoli (cooked)", slot: "dinner", qty: 1 },
      { food: "Whey Protein Powder", slot: "snack", qty: 0.3 },
      { food: "Peanut Butter", slot: "snack", qty: 0.2 },
    ],
  },
] as const;

async function main() {
  const foodIdByName = new Map<string, number>();

  for (const food of FOODS) {
    const record = await prisma.food.upsert({
      where: { name: food.name },
      update: {
        servingSize: 100,
        servingUnit: food.unit,
        caloriesPerServing: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
      },
      create: {
        name: food.name,
        servingSize: 100,
        servingUnit: food.unit,
        caloriesPerServing: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
      },
    });
    foodIdByName.set(food.name, record.id);
  }
  console.log(`Seeded ${FOODS.length} foods.`);

  for (const plan of MEAL_PLANS) {
    const record = await prisma.mealPlan.upsert({
      where: { name: plan.name },
      update: { goal: plan.goal },
      create: { name: plan.name, goal: plan.goal },
    });

    // Re-create items so re-running the seed reflects the current definitions.
    await prisma.mealPlanItem.deleteMany({ where: { mealPlanId: record.id } });
    await prisma.mealPlanItem.createMany({
      data: plan.items.map((item) => ({
        mealPlanId: record.id,
        foodId: foodIdByName.get(item.food)!,
        mealSlot: item.slot,
        quantity: item.qty,
      })),
    });
  }
  console.log(`Seeded ${MEAL_PLANS.length} meal plans.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
