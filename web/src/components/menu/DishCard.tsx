import { motion } from "framer-motion";
import { Clock, Layers, Star } from "lucide-react";
import type { Dish } from "../../types";
import { INGREDIENTS } from "../../data/ingredients";
import { fmt } from "../../lib/pricing";
import { useUI } from "../../store/ui";
import SmartImage from "../fx/SmartImage";
import TiltCard from "../fx/TiltCard";
import { SpiceMeter, VegMark } from "./Badges";

export default function DishCard({ dish, index = 0 }: { dish: Dish; index?: number }) {
  const open = useUI((s) => s.openCustomizer);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 60, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <TiltCard className="h-full">
        <article
          onClick={() => open(dish.id)}
          className="flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/10 bg-coal transition-shadow duration-500 hover:shadow-[0_30px_80px_-30px_rgba(255,90,31,.55)]"
        >
          <div className="relative h-56 overflow-hidden" style={{ transform: "translateZ(30px)" }}>
            <SmartImage src={dish.image} alt={dish.name} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-coal via-transparent to-transparent" />
            <div className="absolute left-4 top-4 flex gap-2">
              <VegMark veg={dish.veg} />
              {dish.tags?.map((t) => (
                <span key={t} className="rounded-full bg-saffron px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink">{t}</span>
              ))}
            </div>
            <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs backdrop-blur">
              <Star size={12} className="fill-saffron text-saffron" /> {dish.rating}
            </span>

            {/* ingredient dots fan out on hover */}
            <div className="absolute bottom-3 left-4 flex">
              {dish.base.slice(0, 7).map((b, i) => (
                <span
                  key={b.id}
                  title={INGREDIENTS[b.id].name}
                  className="h-5 w-5 rounded-full border-2 border-coal transition-all duration-500 group-hover:ml-1"
                  style={{ background: INGREDIENTS[b.id].color, marginLeft: i === 0 ? 0 : -8 }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 p-5" style={{ transform: "translateZ(20px)" }}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-xl font-bold leading-tight">{dish.name}</h3>
              <span className="font-display text-lg font-bold text-saffron">{fmt(dish.price)}</span>
            </div>
            <p className="line-clamp-2 text-sm text-cream/60">{dish.description}</p>
            <div className="mt-auto flex items-center justify-between pt-2 text-xs text-cream/60">
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1"><Clock size={13} /> {dish.prepMins} min</span>
                <SpiceMeter level={dish.spice} />
              </span>
              <span className="flex items-center gap-1 rounded-full bg-flame/15 px-3 py-1.5 font-semibold text-flame transition group-hover:bg-flame group-hover:text-white">
                <Layers size={13} /> Customise
              </span>
            </div>
          </div>
        </article>
      </TiltCard>
    </motion.div>
  );
}
