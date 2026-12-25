import { pool } from "../db";

export interface DishRow {
  id: string; name: string; price: number; prep_mins: number; veg: boolean; active: boolean;
  base: { id: string; removable: boolean }[];
  extras: string[];
}
export interface IngredientRow { id: string; name: string; price: number; veg: boolean }

let cache: { dishes: Map<string, DishRow>; ingredients: Map<string, IngredientRow>; at: number } | null = null;

/** Catalogue cached in memory for 60 s — the server never trusts prices sent by the client */
export async function catalog() {
  if (cache && Date.now() - cache.at < 60_000) return cache;
  const [d, i, di] = await Promise.all([
    pool.query("SELECT id,name,price,prep_mins,veg,active FROM dishes"),
    pool.query("SELECT id,name,price,veg FROM ingredients"),
    pool.query("SELECT dish_id, ingredient_id, role, removable FROM dish_ingredients ORDER BY position"),
  ]);
  const dishes = new Map<string, DishRow>(d.rows.map((r) => [r.id, { ...r, base: [], extras: [] }]));
  for (const r of di.rows) {
    const dish = dishes.get(r.dish_id);
    if (!dish) continue;
    if (r.role === "base") dish.base.push({ id: r.ingredient_id, removable: r.removable });
    else dish.extras.push(r.ingredient_id);
  }
  cache = { dishes, ingredients: new Map(i.rows.map((r) => [r.id, r])), at: Date.now() };
  return cache;
}
