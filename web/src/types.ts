export type Shape =
  | "bunTop" | "bunBottom" | "patty" | "cheese" | "leaf" | "slice" | "ring"
  | "sauce" | "chunk" | "sphere" | "grain" | "noodle" | "base" | "wrap" | "drizzle";

/** How the dish is assembled in the 3D builder */
export type BuildType = "stack" | "bowl" | "pizza" | "plate";

export interface Ingredient {
  id: string;
  name: string;
  color: string;
  shape: Shape;
  /** Price when added as an extra (₹) */
  price: number;
  kcal: number;
  veg: boolean;
  allergens?: string[];
}

export interface DishIngredient {
  id: string;
  /** false = core ingredient that can't be removed (e.g. the bun of a burger) */
  removable: boolean;
}

export interface Dish {
  id: string;
  name: string;
  cuisine: string;
  veg: boolean;
  price: number;
  image: string;
  description: string;
  spice: 0 | 1 | 2 | 3;
  prepMins: number;
  rating: number;
  build: BuildType;
  /** Ingredients that come with the dish, ordered bottom → top */
  base: DishIngredient[];
  /** Optional add-ons */
  extras: string[];
  tags?: string[];
}

export interface Cuisine {
  id: string;
  name: string;
  tagline: string;
  image: string;
  accent: string;
}

export interface CartLine {
  lineId: string;
  dishId: string;
  qty: number;
  removed: string[];
  added: string[];
  unitPrice: number;
}

export type OrderStatus =
  | "PENDING_PAYMENT" | "PAID" | "ACCEPTED" | "PREPARING" | "READY" | "PICKED_UP" | "CANCELLED" | "EXPIRED";
