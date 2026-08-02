import { prisma } from "@/lib/prisma";
import { createFood, deleteFood } from "./actions";

export default async function FoodsPage() {
  const foods = await prisma.food.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-semibold">Food Library</h1>

      <form action={createFood} className="card flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500">Add a food</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <input name="name" placeholder="Name" required className="input col-span-2 sm:col-span-3" />
          <input name="servingSize" type="number" step="0.1" min={0} placeholder="Serving size" required className="input" />
          <input name="servingUnit" placeholder="Unit (g, ml, serving)" defaultValue="g" required className="input" />
          <input name="caloriesPerServing" type="number" step="1" min={0} placeholder="Calories" required className="input" />
          <input name="protein" type="number" step="0.1" min={0} placeholder="Protein (g)" required className="input" />
          <input name="carbs" type="number" step="0.1" min={0} placeholder="Carbs (g)" required className="input" />
          <input name="fat" type="number" step="0.1" min={0} placeholder="Fat (g)" required className="input" />
        </div>
        <button
          type="submit"
          className="self-start rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Add food
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {foods.length === 0 && (
          <p className="text-sm text-zinc-500">No foods saved yet.</p>
        )}
        {foods.map((food) => (
          <div key={food.id} className="card flex items-center justify-between">
            <div>
              <div className="font-medium">{food.name}</div>
              <div className="text-xs text-zinc-500">
                {food.servingSize}
                {food.servingUnit} · {food.caloriesPerServing} kcal · P{food.protein}g C
                {food.carbs}g F{food.fat}g
              </div>
            </div>
            <form action={deleteFood}>
              <input type="hidden" name="id" value={food.id} />
              <button
                type="submit"
                className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
              >
                Delete
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
