import type { Dish } from "../types";
import { photo } from "../lib/images";

const r = (id: string) => ({ id, removable: true });
const fixed = (id: string) => ({ id, removable: false });

export const DISHES: Dish[] = [
  // ── American ─────────────────────────────
  {
    id: "classic-veg-burger", name: "Classic Veg Smash", cuisine: "american", veg: true, price: 189,
    image: photo("photo-1568901346375-23c9450c58cd"), spice: 1, prepMins: 12, rating: 4.7, build: "stack",
    description: "Crispy veg patty, molten cheddar and garden-fresh crunch on a toasted sesame brioche.",
    base: [fixed("bun_bottom"), r("tandoori_mayo"), fixed("veg_patty"), r("cheese"), r("lettuce"), r("tomato"), r("onion"), fixed("bun_top")],
    extras: ["paneer_patty", "pickles", "jalapeno", "mayo", "ketchup", "cheese"],
    tags: ["Bestseller"],
  },
  {
    id: "smoky-chicken-burger", name: "Smoky Chicken Stack", cuisine: "american", veg: false, price: 249,
    image: photo("photo-1550547660-d9450f859349"), spice: 2, prepMins: 14, rating: 4.8, build: "stack",
    description: "Char-grilled chicken, double cheddar, pickles and jalapeños with a smoky kick.",
    base: [fixed("bun_bottom"), r("mayo"), fixed("chicken_patty"), r("cheese"), r("pickles"), r("lettuce"), r("jalapeno"), fixed("bun_top")],
    extras: ["chicken_patty", "tomato", "onion", "ketchup", "tandoori_mayo"],
    tags: ["Spicy"],
  },
  // ── Italian ──────────────────────────────
  {
    id: "margherita", name: "Margherita Napoletana", cuisine: "italian", veg: true, price: 299,
    image: photo("photo-1574071318508-1cdbab80d002"), spice: 0, prepMins: 15, rating: 4.9, build: "pizza",
    description: "San Marzano tomatoes, fior di latte and basil on a 48-hour fermented crust.",
    base: [fixed("pizza_base"), r("tomato_sauce"), r("mozzarella"), r("basil")],
    extras: ["cherry_tomato", "olives", "mushroom", "jalapeno", "parmesan"],
    tags: ["Chef's pick"],
  },
  {
    id: "farmhouse", name: "Farmhouse Garden Pizza", cuisine: "italian", veg: true, price: 349,
    image: photo("photo-1513104890138-7c749659a591"), spice: 1, prepMins: 16, rating: 4.6, build: "pizza",
    description: "Loaded with capsicum, mushrooms, olives and sweet corn.",
    base: [fixed("pizza_base"), r("tomato_sauce"), r("mozzarella"), r("capsicum"), r("mushroom"), r("olives"), r("corn")],
    extras: ["paneer", "jalapeno", "cherry_tomato", "basil", "parmesan"],
  },
  {
    id: "alfredo", name: "Creamy Alfredo Penne", cuisine: "italian", veg: true, price: 279,
    image: photo("photo-1621996346565-e3dbc646d9a9"), spice: 0, prepMins: 13, rating: 4.5, build: "bowl",
    description: "Penne tossed in silky parmesan cream with mushrooms and herbs.",
    base: [fixed("pasta"), r("alfredo"), r("mushroom"), r("basil"), r("parmesan")],
    extras: ["chicken", "corn", "olives", "cherry_tomato", "capsicum"],
  },
  // ── Indian ───────────────────────────────
  {
    id: "veg-biryani", name: "Hyderabadi Veg Dum Biryani", cuisine: "indian", veg: true, price: 259,
    image: photo("photo-1589302168068-964664d93dc0"), spice: 2, prepMins: 20, rating: 4.7, build: "bowl",
    description: "Slow-cooked basmati layered with saffron, vegetables, birista and mint.",
    base: [fixed("basmati"), r("mixed_veg"), r("fried_onion"), r("mint")],
    extras: ["paneer", "raita", "boiled_egg", "cream"],
    tags: ["Bestseller"],
  },
  {
    id: "chicken-biryani", name: "Lucknowi Chicken Biryani", cuisine: "indian", veg: false, price: 329,
    image: photo("photo-1563379091339-03b21ab4a4f8"), spice: 2, prepMins: 22, rating: 4.9, build: "bowl",
    description: "Tender chicken sealed in dum with fragrant basmati and kewra.",
    base: [fixed("basmati"), fixed("chicken"), r("fried_onion"), r("boiled_egg"), r("mint")],
    extras: ["raita", "chicken", "coriander"],
  },
  {
    id: "paneer-makhani", name: "Paneer Butter Masala", cuisine: "indian", veg: true, price: 289,
    image: photo("photo-1565557623262-b51c2513a641"), spice: 1, prepMins: 15, rating: 4.8, build: "plate",
    description: "Charred paneer in a velvety tomato-cashew makhani gravy.",
    base: [fixed("makhani_gravy"), fixed("paneer"), r("cream"), r("coriander")],
    extras: ["paneer", "mixed_veg", "fried_onion"],
  },
  // ── Japanese ─────────────────────────────
  {
    id: "salmon-poke", name: "Salmon Avocado Sushi Bowl", cuisine: "japanese", veg: false, price: 449,
    image: photo("photo-1579871494447-9811cf80d66c"), spice: 0, prepMins: 12, rating: 4.8, build: "bowl",
    description: "Sushi rice, Atlantic salmon, avocado, cucumber, edamame and soy glaze.",
    base: [fixed("sushi_rice"), r("salmon"), r("avocado"), r("cucumber"), r("edamame"), r("soy_drizzle")],
    extras: ["salmon", "tofu", "scallion", "chili_oil"],
  },
  {
    id: "shoyu-ramen", name: "Shoyu Ramen", cuisine: "japanese", veg: false, price: 399,
    image: photo("photo-1569718212165-3a8278d5f624"), spice: 1, prepMins: 18, rating: 4.7, build: "bowl",
    description: "12-hour broth, springy noodles, ajitama egg, bok choy and scallions.",
    base: [fixed("shoyu_broth"), fixed("ramen_noodles"), r("soft_egg"), r("bok_choy"), r("scallion")],
    extras: ["tofu", "chili_oil", "soft_egg", "corn", "chicken"],
  },
  // ── Chinese ──────────────────────────────
  {
    id: "hakka-noodles", name: "Veg Hakka Noodles", cuisine: "chinese", veg: true, price: 219,
    image: photo("photo-1585032226651-759b368d7246"), spice: 2, prepMins: 10, rating: 4.5, build: "bowl",
    description: "Wok-tossed noodles with crunchy cabbage, carrots, capsicum and scallions.",
    base: [fixed("hakka_noodles"), r("cabbage"), r("carrot"), r("capsicum"), r("scallion")],
    extras: ["tofu", "chicken", "chili_oil", "mushroom", "soft_egg"],
  },
  // ── Mexican ──────────────────────────────
  {
    id: "veg-tacos", name: "Loaded Street Tacos", cuisine: "mexican", veg: true, price: 239,
    image: photo("photo-1565299585323-38d6b0865b47"), spice: 2, prepMins: 11, rating: 4.6, build: "plate",
    description: "Soft corn tortillas, black beans, pico de gallo, guac and sour cream.",
    base: [fixed("tortilla"), r("beans"), r("salsa"), r("guacamole"), r("sour_cream"), r("lettuce")],
    extras: ["jalapeno", "cheese", "corn", "paneer"],
  },
  {
    id: "burrito-bowl", name: "Burrito Bowl", cuisine: "mexican", veg: true, price: 299,
    image: photo("photo-1512621776951-a57141f2eefd"), spice: 1, prepMins: 12, rating: 4.7, build: "bowl",
    description: "Cilantro-lime rice with beans, corn, salsa, guacamole and crema.",
    base: [fixed("mex_rice"), r("beans"), r("corn"), r("salsa"), r("guacamole"), r("sour_cream")],
    extras: ["chicken", "paneer", "jalapeno", "cheese"],
  },
  // ── Mediterranean ────────────────────────
  {
    id: "falafel-bowl", name: "Falafel Mezze Bowl", cuisine: "mediterranean", veg: true, price: 319,
    image: photo("photo-1540189549336-e6e99c3679fe"), spice: 0, prepMins: 12, rating: 4.6, build: "bowl",
    description: "Crisp falafel over whipped hummus with cucumber, tomatoes, feta and tahini.",
    base: [fixed("hummus"), r("falafel"), r("cucumber"), r("cherry_tomato"), r("feta"), r("tahini")],
    extras: ["pita_chips", "olives", "falafel", "avocado"],
  },
  // ── Desserts ─────────────────────────────
  {
    id: "fudge-sundae", name: "Hot Fudge Sundae", cuisine: "desserts", veg: true, price: 199,
    image: photo("photo-1563805042-7684c019e1cb"), spice: 0, prepMins: 5, rating: 4.9, build: "bowl",
    description: "Vanilla and chocolate scoops, hot fudge, almonds, sprinkles and a cherry on top.",
    base: [fixed("vanilla_scoop"), r("choco_scoop"), r("choco_sauce"), r("nuts"), r("sprinkles"), r("cherry")],
    extras: ["brownie", "vanilla_scoop", "choco_scoop"],
    tags: ["Sweet tooth"],
  },
];

export const DISH_MAP: Record<string, Dish> = Object.fromEntries(DISHES.map((d) => [d.id, d]));
