import { prisma } from "@/lib/prisma";
import { GOALS, MEAL_SLOTS, type Goal, type MealSlot } from "@/lib/nutrition";
import {
  addMealPlanItem,
  createMealPlan,
  deleteMealPlan,
  deleteMealPlanItem,
} from "./actions";

const GOAL_LABELS: Record<Goal, string> = {
  cut: "Cut",
  bulk: "Bulk",
  lean_bulk: "Lean bulk",
};

const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export default async function MealPlansPage() {
  const [plans, foods] = await Promise.all([
    prisma.mealPlan.findMany({
      orderBy: { name: "asc" },
      include: { items: { include: { food: true } } },
    }),
    prisma.food.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-semibold">Meal Plans</h1>

      <form action={createMealPlan} className="card flex flex-wrap items-center gap-2">
        <input name="name" placeholder="Plan name (e.g. Cut Day A)" required className="input flex-1" />
        <select name="goal" required className="input">
          {GOALS.map((goal) => (
            <option key={goal} value={goal}>
              {GOAL_LABELS[goal]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Create plan
        </button>
      </form>

      {plans.length === 0 && (
        <p className="text-sm text-zinc-500">No meal plans yet.</p>
      )}

      {plans.map((plan) => {
        const totals = plan.items.reduce(
          (acc, item) => ({
            calories: acc.calories + item.food.caloriesPerServing * item.quantity,
            protein: acc.protein + item.food.protein * item.quantity,
            carbs: acc.carbs + item.food.carbs * item.quantity,
            fat: acc.fat + item.food.fat * item.quantity,
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );

        return (
          <div key={plan.id} className="card flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{plan.name}</div>
                <div className="text-xs text-zinc-500">
                  {GOAL_LABELS[plan.goal as Goal]} · {Math.round(totals.calories)} kcal · P
                  {Math.round(totals.protein)}g C{Math.round(totals.carbs)}g F
                  {Math.round(totals.fat)}g
                </div>
              </div>
              <form action={deleteMealPlan}>
                <input type="hidden" name="id" value={plan.id} />
                <button
                  type="submit"
                  className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                >
                  Delete plan
                </button>
              </form>
            </div>

            {MEAL_SLOTS.map((slot) => {
              const slotItems = plan.items.filter((i) => i.mealSlot === slot);
              return (
                <div key={slot} className="flex flex-col gap-1 border-t border-zinc-200 pt-2 dark:border-zinc-800">
                  <div className="text-xs font-medium text-zinc-500">{MEAL_SLOT_LABELS[slot]}</div>
                  {slotItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span>
                        {item.food.name} × {item.quantity}
                      </span>
                      <form action={deleteMealPlanItem}>
                        <input type="hidden" name="id" value={item.id} />
                        <button
                          type="submit"
                          className="text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          Remove
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              );
            })}

            {foods.length > 0 && (
              <form action={addMealPlanItem} className="flex flex-wrap items-center gap-2 pt-1">
                <input type="hidden" name="mealPlanId" value={plan.id} />
                <select name="mealSlot" required className="input">
                  {MEAL_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {MEAL_SLOT_LABELS[slot]}
                    </option>
                  ))}
                </select>
                <select name="foodId" required className="input">
                  {foods.map((food) => (
                    <option key={food.id} value={food.id}>
                      {food.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  name="quantity"
                  step="0.1"
                  min={0}
                  defaultValue={1}
                  required
                  className="input w-24"
                />
                <button
                  type="submit"
                  className="rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  Add item
                </button>
              </form>
            )}
          </div>
        );
      })}
    </div>
  );
}
