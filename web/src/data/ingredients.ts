import type { Ingredient } from "../types";

const list: Ingredient[] = [
  // Burgers & sandwiches
  { id: "bun_bottom", name: "Brioche bun (base)", color: "#c98228", shape: "bunBottom", price: 0, kcal: 120, veg: true, allergens: ["gluten"] },
  { id: "bun_top", name: "Sesame brioche bun", color: "#d9902f", shape: "bunTop", price: 0, kcal: 140, veg: true, allergens: ["gluten", "sesame"] },
  { id: "veg_patty", name: "Crispy veg patty", color: "#8a5a2b", shape: "patty", price: 60, kcal: 220, veg: true, allergens: ["gluten"] },
  { id: "paneer_patty", name: "Grilled paneer slab", color: "#ead7ae", shape: "patty", price: 80, kcal: 260, veg: true, allergens: ["dairy"] },
  { id: "chicken_patty", name: "Smoky chicken patty", color: "#7a4a26", shape: "patty", price: 90, kcal: 280, veg: false },
  { id: "cheese", name: "Cheddar slice", color: "#f5b82e", shape: "cheese", price: 30, kcal: 90, veg: true, allergens: ["dairy"] },
  { id: "lettuce", name: "Iceberg lettuce", color: "#5fae3e", shape: "leaf", price: 10, kcal: 5, veg: true },
  { id: "tomato", name: "Tomato slice", color: "#e2412f", shape: "slice", price: 10, kcal: 5, veg: true },
  { id: "onion", name: "Red onion rings", color: "#c77dba", shape: "ring", price: 10, kcal: 10, veg: true },
  { id: "pickles", name: "Dill pickles", color: "#7c9a2a", shape: "slice", price: 15, kcal: 4, veg: true },
  { id: "jalapeno", name: "Jalapeños", color: "#3f8f2f", shape: "ring", price: 20, kcal: 4, veg: true },
  { id: "mayo", name: "Eggless mayo", color: "#f4ecd0", shape: "sauce", price: 10, kcal: 90, veg: true },
  { id: "tandoori_mayo", name: "Tandoori mayo", color: "#e27a3a", shape: "sauce", price: 15, kcal: 95, veg: true },
  { id: "ketchup", name: "Tomato ketchup", color: "#c62828", shape: "sauce", price: 0, kcal: 20, veg: true },

  // Pizza & pasta
  { id: "pizza_base", name: "Hand-tossed crust", color: "#e8c48a", shape: "base", price: 0, kcal: 300, veg: true, allergens: ["gluten"] },
  { id: "tomato_sauce", name: "San Marzano sauce", color: "#c0392b", shape: "sauce", price: 0, kcal: 40, veg: true },
  { id: "mozzarella", name: "Mozzarella", color: "#fff3d6", shape: "cheese", price: 50, kcal: 160, veg: true, allergens: ["dairy"] },
  { id: "capsicum", name: "Capsicum", color: "#3aa845", shape: "ring", price: 25, kcal: 6, veg: true },
  { id: "olives", name: "Black olives", color: "#2b2b2b", shape: "ring", price: 30, kcal: 15, veg: true },
  { id: "mushroom", name: "Mushrooms", color: "#c9b49a", shape: "chunk", price: 35, kcal: 10, veg: true },
  { id: "corn", name: "Sweet corn", color: "#f6d13b", shape: "grain", price: 20, kcal: 30, veg: true },
  { id: "basil", name: "Fresh basil", color: "#2e7d32", shape: "leaf", price: 15, kcal: 1, veg: true },
  { id: "cherry_tomato", name: "Cherry tomatoes", color: "#e53935", shape: "sphere", price: 25, kcal: 8, veg: true },
  { id: "pasta", name: "Penne pasta", color: "#f3cf7a", shape: "noodle", price: 0, kcal: 280, veg: true, allergens: ["gluten"] },
  { id: "alfredo", name: "Alfredo cream sauce", color: "#f8f0dc", shape: "sauce", price: 0, kcal: 180, veg: true, allergens: ["dairy"] },
  { id: "parmesan", name: "Parmesan shavings", color: "#fff8e1", shape: "grain", price: 40, kcal: 60, veg: true, allergens: ["dairy"] },

  // Indian
  { id: "basmati", name: "Aged basmati rice", color: "#f7f1e3", shape: "grain", price: 0, kcal: 260, veg: true },
  { id: "paneer", name: "Paneer cubes", color: "#f3e9d2", shape: "chunk", price: 60, kcal: 180, veg: true, allergens: ["dairy"] },
  { id: "chicken", name: "Chicken pieces", color: "#b8743a", shape: "chunk", price: 80, kcal: 220, veg: false },
  { id: "mixed_veg", name: "Seasonal vegetables", color: "#ef8a3c", shape: "chunk", price: 30, kcal: 40, veg: true },
  { id: "fried_onion", name: "Birista (fried onion)", color: "#a0612b", shape: "ring", price: 15, kcal: 60, veg: true },
  { id: "mint", name: "Mint leaves", color: "#2f9e44", shape: "leaf", price: 0, kcal: 1, veg: true },
  { id: "boiled_egg", name: "Boiled egg", color: "#fdf6e3", shape: "sphere", price: 25, kcal: 70, veg: false, allergens: ["egg"] },
  { id: "makhani_gravy", name: "Makhani gravy", color: "#e07b39", shape: "base", price: 0, kcal: 210, veg: true, allergens: ["dairy", "nuts"] },
  { id: "cream", name: "Fresh cream swirl", color: "#fffaf0", shape: "drizzle", price: 20, kcal: 50, veg: true, allergens: ["dairy"] },
  { id: "coriander", name: "Coriander", color: "#43a047", shape: "leaf", price: 0, kcal: 1, veg: true },
  { id: "raita", name: "Cucumber raita", color: "#eef4f0", shape: "sauce", price: 30, kcal: 60, veg: true, allergens: ["dairy"] },

  // Japanese & Chinese
  { id: "sushi_rice", name: "Seasoned sushi rice", color: "#fafafa", shape: "grain", price: 0, kcal: 220, veg: true },
  { id: "salmon", name: "Atlantic salmon", color: "#f4845f", shape: "slice", price: 120, kcal: 120, veg: false, allergens: ["fish"] },
  { id: "avocado", name: "Avocado", color: "#9ccc4f", shape: "slice", price: 60, kcal: 80, veg: true },
  { id: "cucumber", name: "Cucumber", color: "#b5d98a", shape: "slice", price: 10, kcal: 4, veg: true },
  { id: "edamame", name: "Edamame", color: "#7cb342", shape: "sphere", price: 40, kcal: 60, veg: true, allergens: ["soy"] },
  { id: "soy_drizzle", name: "Soy glaze", color: "#3e2723", shape: "drizzle", price: 0, kcal: 15, veg: true, allergens: ["soy", "gluten"] },
  { id: "ramen_noodles", name: "Fresh ramen noodles", color: "#f2d28b", shape: "noodle", price: 0, kcal: 300, veg: true, allergens: ["gluten"] },
  { id: "shoyu_broth", name: "Shoyu broth", color: "#b9732f", shape: "base", price: 0, kcal: 90, veg: true, allergens: ["soy"] },
  { id: "soft_egg", name: "Ajitama soft egg", color: "#ffb300", shape: "sphere", price: 40, kcal: 75, veg: false, allergens: ["egg"] },
  { id: "tofu", name: "Silken tofu", color: "#f5f0e1", shape: "chunk", price: 50, kcal: 80, veg: true, allergens: ["soy"] },
  { id: "bok_choy", name: "Bok choy", color: "#66bb6a", shape: "leaf", price: 30, kcal: 10, veg: true },
  { id: "scallion", name: "Scallions", color: "#8bc34a", shape: "ring", price: 0, kcal: 2, veg: true },
  { id: "chili_oil", name: "Chili crisp oil", color: "#d84315", shape: "drizzle", price: 20, kcal: 40, veg: true },
  { id: "hakka_noodles", name: "Hakka noodles", color: "#e9c46a", shape: "noodle", price: 0, kcal: 320, veg: true, allergens: ["gluten"] },
  { id: "cabbage", name: "Shredded cabbage", color: "#c5e1a5", shape: "grain", price: 0, kcal: 10, veg: true },
  { id: "carrot", name: "Carrot juliennes", color: "#fb8c00", shape: "grain", price: 0, kcal: 10, veg: true },

  // Mexican & Mediterranean
  { id: "tortilla", name: "Corn tortilla", color: "#e8c07d", shape: "wrap", price: 0, kcal: 110, veg: true },
  { id: "beans", name: "Black beans", color: "#4e2a17", shape: "sphere", price: 30, kcal: 90, veg: true },
  { id: "salsa", name: "Pico de gallo", color: "#e53935", shape: "chunk", price: 20, kcal: 15, veg: true },
  { id: "guacamole", name: "Guacamole", color: "#7cb342", shape: "sauce", price: 50, kcal: 110, veg: true },
  { id: "sour_cream", name: "Sour cream", color: "#fafafa", shape: "drizzle", price: 25, kcal: 60, veg: true, allergens: ["dairy"] },
  { id: "mex_rice", name: "Cilantro-lime rice", color: "#f1ead2", shape: "grain", price: 0, kcal: 220, veg: true },
  { id: "falafel", name: "Falafel", color: "#8d6e3f", shape: "sphere", price: 50, kcal: 180, veg: true, allergens: ["sesame"] },
  { id: "hummus", name: "Hummus", color: "#e6cf9c", shape: "base", price: 0, kcal: 150, veg: true, allergens: ["sesame"] },
  { id: "tahini", name: "Tahini drizzle", color: "#f5e6c8", shape: "drizzle", price: 15, kcal: 70, veg: true, allergens: ["sesame"] },
  { id: "pita_chips", name: "Pita chips", color: "#d8a957", shape: "chunk", price: 25, kcal: 90, veg: true, allergens: ["gluten"] },
  { id: "feta", name: "Feta cheese", color: "#fbfbf5", shape: "chunk", price: 45, kcal: 75, veg: true, allergens: ["dairy"] },

  // Desserts
  { id: "vanilla_scoop", name: "Madagascar vanilla scoop", color: "#fff3e0", shape: "sphere", price: 60, kcal: 140, veg: true, allergens: ["dairy"] },
  { id: "choco_scoop", name: "Belgian chocolate scoop", color: "#5d4037", shape: "sphere", price: 70, kcal: 160, veg: true, allergens: ["dairy"] },
  { id: "choco_sauce", name: "Hot fudge", color: "#3e2723", shape: "drizzle", price: 20, kcal: 80, veg: true, allergens: ["dairy"] },
  { id: "sprinkles", name: "Rainbow sprinkles", color: "#ec407a", shape: "grain", price: 10, kcal: 20, veg: true },
  { id: "nuts", name: "Roasted almonds", color: "#a1887f", shape: "chunk", price: 30, kcal: 70, veg: true, allergens: ["nuts"] },
  { id: "cherry", name: "Maraschino cherry", color: "#c62828", shape: "sphere", price: 10, kcal: 10, veg: true },
  { id: "brownie", name: "Fudge brownie bits", color: "#4a2c20", shape: "chunk", price: 40, kcal: 150, veg: true, allergens: ["gluten", "dairy"] },
];

export const INGREDIENTS: Record<string, Ingredient> = Object.fromEntries(list.map((i) => [i.id, i]));
