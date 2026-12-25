import { catalog } from "./catalog";
import { config } from "../config";
import { HttpError } from "../middleware/errors";

export interface ItemInput { dishId: string; qty: number; removed: string[]; added: string[] }

/**
 * Validates every customisation against the catalogue and recomputes prices server-side:
 *  - you can only remove ingredients marked removable
 *  - you can only add ingredients listed as extras for that dish
 */
export async function priceCart(items: ItemInput[]) {
  const { dishes, ingredients } = await catalog();
  let subtotal = 0;
  let prepMins = 0;
  const priced = items.map((it) => {
    const dish = dishes.get(it.dishId);
    if (!dish || !dish.active) throw new HttpError(400, `Dish ${it.dishId} is not available`);
    const removable = new Set(dish.base.filter((b) => b.removable).map((b) => b.id));
    for (const r of it.removed) if (!removable.has(r)) throw new HttpError(400, `${r} can't be removed from ${dish.name}`);
    const extras = new Set(dish.extras);
    for (const a of it.added) if (!extras.has(a)) throw new HttpError(400, `${a} isn't an add-on for ${dish.name}`);
    if (new Set(it.added).size !== it.added.length) throw new HttpError(400, "Duplicate add-on");

    const unitPrice = dish.price + it.added.reduce((s, id) => s + (ingredients.get(id)?.price ?? 0), 0);
    subtotal += unitPrice * it.qty;
    prepMins = Math.max(prepMins, dish.prep_mins + it.added.length);
    return { ...it, unitPrice };
  });
  const tax = Math.round(subtotal * config.taxRate);
  const total = subtotal + tax + config.deliveryFee;
  return { items: priced, subtotal, tax, deliveryFee: config.deliveryFee, total, prepMins };
}
