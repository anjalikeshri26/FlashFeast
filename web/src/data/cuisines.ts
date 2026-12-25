import type { Cuisine } from "../types";
import { photo } from "../lib/images";

export const CUISINES: Cuisine[] = [
  { id: "indian", name: "Indian", tagline: "Dum, tadka & tandoor", image: photo("photo-1585937421612-70a008356fbe"), accent: "#ff8a00" },
  { id: "italian", name: "Italian", tagline: "Wood-fired & hand-rolled", image: photo("photo-1574071318508-1cdbab80d002"), accent: "#e63946" },
  { id: "american", name: "American", tagline: "Stacked, smashed, saucy", image: photo("photo-1568901346375-23c9450c58cd"), accent: "#ffb703" },
  { id: "japanese", name: "Japanese", tagline: "Umami in every bite", image: photo("photo-1579871494447-9811cf80d66c"), accent: "#f4845f" },
  { id: "chinese", name: "Chinese", tagline: "Wok-tossed, fire-kissed", image: photo("photo-1585032226651-759b368d7246"), accent: "#d84315" },
  { id: "mexican", name: "Mexican", tagline: "Bold, bright, loaded", image: photo("photo-1565299585323-38d6b0865b47"), accent: "#7cb342" },
  { id: "mediterranean", name: "Mediterranean", tagline: "Sun-soaked & fresh", image: photo("photo-1540189549336-e6e99c3679fe"), accent: "#2d9c5a" },
  { id: "desserts", name: "Desserts", tagline: "Save room. Seriously.", image: photo("photo-1563805042-7684c019e1cb"), accent: "#ec407a" },
];
