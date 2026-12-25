import { DISH_MAP } from "../data/menu";
import { INGREDIENTS } from "../data/ingredients";
import type { Dish } from "../types";

export const fmt = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/** Removing an ingredient is free; extras add their price. Server re-validates this. */
export function priceFor(dishId: string, added: string[]) {
  const dish = DISH_MAP[dishId];
  if (!dish) return 0;
  return dish.price + added.reduce((s, id) => s + (INGREDIENTS[id]?.price ?? 0), 0);
}

export function activeIngredients(dish: Dish, removed: string[], added: string[]) {
  return [...dish.base.map((b) => b.id).filter((id) => !removed.includes(id)), ...added];
}

export function caloriesFor(dish: Dish, removed: string[], added: string[]) {
  return activeIngredients(dish, removed, added).reduce((s, id) => s + (INGREDIENTS[id]?.kcal ?? 0), 0);
}

export function allergensFor(dish: Dish, removed: string[], added: string[]) {
  const set = new Set<string>();
  activeIngredients(dish, removed, added).forEach((id) => INGREDIENTS[id]?.allergens?.forEach((a) => set.add(a)));
  return [...set];
}

export function describeLine(removed: string[], added: string[]) {
  const parts = [
    ...removed.map((id) => `No ${INGREDIENTS[id]?.name.toLowerCase()}`),
    ...added.map((id) => `+ ${INGREDIENTS[id]?.name}`),
  ];
  return parts.length ? parts.join(" · ") : "As the chef intended";
}

export const DELIVERY_FEE = 39;
export const TAX_RATE = 0.05;
