import { motion } from "framer-motion";
import { Check, Lock, Plus, X } from "lucide-react";
import type { Ingredient } from "../../types";
import { fmt } from "../../lib/pricing";

export default function IngredientChip({
  ing, on, locked = false, showPrice = false, onToggle,
}: { ing: Ingredient; on: boolean; locked?: boolean; showPrice?: boolean; onToggle: () => void }) {
  return (
    <motion.button
      layout
      type="button"
      disabled={locked}
      onClick={onToggle}
      whileHover={locked ? undefined : { y: -3 }}
      whileTap={locked ? undefined : { scale: 0.92 }}
      className={`group relative flex items-center gap-2 overflow-hidden rounded-full border py-1.5 pl-1.5 pr-3 text-sm transition-colors duration-300 ${
        on ? "border-transparent bg-cream text-ink" : `border-white/15 bg-white/5 text-cream/60 ${showPrice ? "" : "line-through decoration-cream/40"}`
      } ${locked ? "cursor-not-allowed opacity-90 no-underline" : ""}`}
    >
      <motion.span
        animate={{ scale: on ? 1 : 0.75, rotate: on ? 0 : -90 }}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full shadow-inner"
        style={{ background: ing.color }}
      >
        {locked ? <Lock size={12} className="text-black/60" /> : on ? <Check size={14} className="text-black/60" /> : showPrice ? <Plus size={14} className="text-black/60" /> : <X size={14} className="text-black/60" />}
      </motion.span>
      <span className="whitespace-nowrap font-medium">{ing.name}</span>
      {showPrice && ing.price > 0 && <span className={`text-xs font-semibold ${on ? "text-flame" : "text-saffron"}`}>+{fmt(ing.price)}</span>}
      {!ing.veg && <span className="h-2 w-2 rounded-full bg-red-500" title="Non-veg" />}
    </motion.button>
  );
}
