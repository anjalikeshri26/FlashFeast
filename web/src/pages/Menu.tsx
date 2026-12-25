import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CUISINES } from "../data/cuisines";
import { DISHES } from "../data/menu";
import { INGREDIENTS } from "../data/ingredients";
import DishCard from "../components/menu/DishCard";
import SplitText from "../components/fx/SplitText";
import ParallaxImage from "../components/fx/ParallaxImage";

type Diet = "all" | "veg" | "nonveg";

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const cuisine = params.get("cuisine") ?? "all";
  const [diet, setDiet] = useState<Diet>("all");
  const [q, setQ] = useState("");
  const [without, setWithout] = useState<string>("");

  const current = CUISINES.find((c) => c.id === cuisine);

  const dishes = useMemo(() => {
    const term = q.trim().toLowerCase();
    return DISHES.filter((d) => {
      if (cuisine !== "all" && d.cuisine !== cuisine) return false;
      if (diet === "veg" && !d.veg) return false;
      if (diet === "nonveg" && d.veg) return false;
      // "Without" = only dishes where that ingredient is absent or removable
      if (without && d.base.some((b) => b.id === without && !b.removable)) return false;
      if (!term) return true;
      return (
        d.name.toLowerCase().includes(term) ||
        d.base.some((b) => INGREDIENTS[b.id].name.toLowerCase().includes(term))
      );
    });
  }, [cuisine, diet, q, without]);

  const allergenOptions = ["cheese", "onion", "mushroom", "paneer", "boiled_egg", "mayo"];

  return (
    <div className="pb-24">
      {/* Parallax banner */}
      <div className="relative h-[60vh]">
        <ParallaxImage key={current?.id ?? "all"} src={current?.image ?? CUISINES[2].image} alt="" className="absolute inset-0" strength={20} />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/60 to-ink" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-12">
          <h1 key={cuisine} className="font-display text-5xl font-extrabold md:text-7xl">
            <SplitText text={current ? `${current.name} kitchen` : "The whole menu"} />
          </h1>
          <p className="mt-3 text-cream/70">{current?.tagline ?? "Every dish can be rebuilt, ingredient by ingredient."}</p>
        </div>
      </div>

      {/* Sticky filters */}
      <div className="sticky top-20 z-30 mx-auto max-w-7xl px-6">
        <div className="glass flex flex-col gap-3 rounded-3xl p-3 md:flex-row md:items-center">
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {[{ id: "all", name: "All" }, ...CUISINES].map((c) => (
              <button
                key={c.id}
                onClick={() => setParams(c.id === "all" ? {} : { cuisine: c.id })}
                className="relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium"
              >
                {cuisine === c.id && <motion.span layoutId="cuisine-pill" className="absolute inset-0 rounded-full bg-flame" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                <span className="relative">{c.name}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-1 items-center gap-2 md:justify-end">
            <div className="flex rounded-full bg-white/5 p-1 text-xs">
              {(["all", "veg", "nonveg"] as Diet[]).map((d) => (
                <button key={d} onClick={() => setDiet(d)} className="relative rounded-full px-3 py-1.5 font-semibold">
                  {diet === d && <motion.span layoutId="diet-pill" className="absolute inset-0 rounded-full bg-cream" />}
                  <span className={`relative ${diet === d ? "text-ink" : ""}`}>{d === "all" ? "All" : d === "veg" ? "Veg" : "Non-veg"}</span>
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-2">
              <Search size={14} className="text-cream/50" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dish or ingredient…" className="w-36 bg-transparent text-sm outline-none placeholder:text-cream/40" />
            </label>
          </div>
        </div>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto text-xs">
          <span className="py-1.5 text-cream/50">Can be made without:</span>
          {allergenOptions.map((id) => (
            <button key={id} onClick={() => setWithout(without === id ? "" : id)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 transition ${without === id ? "border-flame bg-flame/20 text-flame" : "border-white/10 text-cream/60"}`}>
              {INGREDIENTS[id].name}
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="mx-auto mt-10 grid max-w-7xl gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {dishes.map((d, i) => <DishCard key={d.id} dish={d} index={i} />)}
        </AnimatePresence>
      </motion.div>
      {dishes.length === 0 && <p className="mt-20 text-center text-cream/50">Nothing matches — try another filter.</p>}
    </div>
  );
}
