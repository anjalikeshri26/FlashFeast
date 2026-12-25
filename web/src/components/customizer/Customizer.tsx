import { AnimatePresence, motion, animate } from "framer-motion";
import { Box, Image as ImageIcon, Minus, Plus, RotateCcw, X, AlertTriangle, Flame as FlameIcon } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { Dish } from "../../types";
import { DISH_MAP } from "../../data/menu";
import { INGREDIENTS } from "../../data/ingredients";
import { allergensFor, caloriesFor, fmt, priceFor } from "../../lib/pricing";
import { getLenis } from "../../lib/smoothScroll";
import { useCart } from "../../store/cart";
import { useUI } from "../../store/ui";
import SmartImage from "../fx/SmartImage";
import { SpiceMeter, VegMark } from "../menu/Badges";
import IngredientChip from "./IngredientChip";

const FoodBuilder3D = lazy(() => import("../three/FoodBuilder3D"));

function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const c = animate(v, value, { duration: 0.5, onUpdate: setV });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{format(v)}</>;
}

function Panel({ dish, lineId, onClose }: { dish: Dish; lineId?: string; onClose: () => void }) {
  const lines = useCart((s) => s.lines);
  const add = useCart((s) => s.add);
  const update = useCart((s) => s.update);
  const setOpen = useCart((s) => s.setOpen);
  const existing = lineId ? lines.find((l) => l.lineId === lineId) : undefined;

  const [removed, setRemoved] = useState<string[]>(existing?.removed ?? []);
  const [added, setAdded] = useState<string[]>(existing?.added ?? []);
  const [qty, setQty] = useState(existing?.qty ?? 1);
  const [view, setView] = useState<"3d" | "photo">("3d");
  const [lastAction, setLastAction] = useState<string | null>(null);

  useEffect(() => {
    getLenis()?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { getLenis()?.start(); window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const baseIds = dish.base.map((b) => b.id);
  const extras = dish.extras.filter((id) => !baseIds.includes(id));
  // extras that are also base items (e.g. "double cheese") are handled as "double" add-ons
  const doubles = dish.extras.filter((id) => baseIds.includes(id));

  const active = useMemo(
    () => new Set([...baseIds.filter((id) => !removed.includes(id)), ...added]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [removed, added, dish.id]
  );

  const unit = priceFor(dish.id, added);
  const kcal = caloriesFor(dish, removed, added);
  const allergens = allergensFor(dish, removed, added);
  const isVeg = [...active].every((id) => INGREDIENTS[id]?.veg) ;

  const flash = (msg: string) => { setLastAction(msg); setTimeout(() => setLastAction(null), 1600); };

  const toggleBase = (id: string) => {
    const name = INGREDIENTS[id].name;
    setRemoved((r) => {
      const has = r.includes(id);
      flash(has ? `Added back ${name}` : `Removed ${name}`);
      return has ? r.filter((x) => x !== id) : [...r, id];
    });
  };
  const toggleExtra = (id: string) => {
    const name = INGREDIENTS[id].name;
    setAdded((a) => {
      const has = a.includes(id);
      flash(has ? `Removed extra ${name}` : `Extra ${name} added`);
      return has ? a.filter((x) => x !== id) : [...a, id];
    });
  };
  const reset = () => { setRemoved([]); setAdded([]); flash("Back to the chef's recipe"); };

  const submit = () => {
    if (existing) update(existing.lineId, { removed, added, qty });
    else add({ dishId: dish.id, qty, removed, added });
    onClose();
    setTimeout(() => setOpen(true), 250);
  };

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-md" />
      <motion.div
        initial={{ y: 120, opacity: 0, scale: 0.94, rotateX: 12 }}
        animate={{ y: 0, opacity: 1, scale: 1, rotateX: 0 }}
        exit={{ y: 120, opacity: 0, scale: 0.94 }}
        transition={{ type: "spring", stiffness: 160, damping: 22 }}
        style={{ transformPerspective: 1200 }}
        className="relative grid max-h-[94vh] w-full max-w-6xl overflow-hidden rounded-t-[2rem] border border-white/10 bg-ink md:grid-cols-[1.1fr_1fr] md:rounded-[2rem]"
      >
        {/* ── Left: live 3D build ── */}
        <div className="relative h-[40vh] bg-[radial-gradient(circle_at_50%_40%,#3a1d10_0%,#0d0b0a_70%)] md:h-[86vh]">
          {view === "3d" ? (
            <Suspense fallback={<div className="grid h-full place-items-center text-cream/40">Plating up…</div>}>
              <FoodBuilder3D dish={dish} active={active} />
            </Suspense>
          ) : (
            <SmartImage src={dish.image} alt={dish.name} className="h-full w-full object-cover" />
          )}

          <div className="absolute left-4 top-4 flex gap-1 rounded-full bg-black/50 p-1 backdrop-blur">
            {(["3d", "photo"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className="relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
                {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-flame" />}
                <span className="relative flex items-center gap-1.5">{v === "3d" ? <Box size={13} /> : <ImageIcon size={13} />}{v === "3d" ? "3D build" : "Real photo"}</span>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {lastAction && (
              <motion.div key={lastAction} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="absolute bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink shadow-xl">
                {lastAction}
              </motion.div>
            )}
          </AnimatePresence>
          {view === "3d" && <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-cream/40">Drag to rotate · tap ingredients to add or remove</p>}
        </div>

        {/* ── Right: ingredient controls ── */}
        <div data-lenis-prevent className="no-scrollbar flex max-h-[54vh] flex-col overflow-y-auto md:max-h-[86vh]">
          <div className="p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-cream/50">
                  <VegMark veg={isVeg} /> {dish.cuisine} · <SpiceMeter level={dish.spice} />
                </div>
                <h2 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">{dish.name}</h2>
              </div>
              <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 transition hover:rotate-90 hover:bg-white/20"><X size={18} /></button>
            </div>
            <p className="mt-3 text-cream/60">{dish.description}</p>

            {/* Nutrition strip */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="glass rounded-2xl p-3">
                <p className="text-[10px] uppercase tracking-widest text-cream/50">Calories</p>
                <p className="font-display text-xl font-bold"><AnimatedNumber value={kcal} format={(n) => `${Math.round(n)}`} /> <span className="text-xs text-cream/50">kcal</span></p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10"><motion.div animate={{ width: `${Math.min(100, (kcal / 1200) * 100)}%` }} className="h-full bg-saffron" /></div>
              </div>
              <div className="glass rounded-2xl p-3">
                <p className="text-[10px] uppercase tracking-widest text-cream/50">Ingredients</p>
                <p className="font-display text-xl font-bold">{active.size}</p>
              </div>
              <div className="glass rounded-2xl p-3">
                <p className="text-[10px] uppercase tracking-widest text-cream/50">Ready in</p>
                <p className="font-display text-xl font-bold">{dish.prepMins + added.length}<span className="text-xs text-cream/50"> min</span></p>
              </div>
            </div>

            {/* Base ingredients */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">What's inside <span className="text-cream/40">· tap to remove</span></h3>
                {(removed.length > 0 || added.length > 0) && (
                  <button onClick={reset} className="flex items-center gap-1 text-xs text-flame"><RotateCcw size={12} /> Reset</button>
                )}
              </div>
              <motion.div layout className="flex flex-wrap gap-2">
                {dish.base.map((b) => (
                  <IngredientChip key={b.id} ing={INGREDIENTS[b.id]} on={!removed.includes(b.id)} locked={!b.removable} onToggle={() => toggleBase(b.id)} />
                ))}
              </motion.div>
            </div>

            {/* Extras */}
            <div className="mt-8">
              <h3 className="mb-3 font-semibold">Make it yours <span className="text-cream/40">· add extras</span></h3>
              <motion.div layout className="flex flex-wrap gap-2">
                {[...extras, ...doubles].map((id) => (
                  <IngredientChip
                    key={id}
                    ing={doubles.includes(id) ? { ...INGREDIENTS[id], name: `Extra ${INGREDIENTS[id].name.toLowerCase()}` } : INGREDIENTS[id]}
                    on={added.includes(id)}
                    showPrice
                    onToggle={() => toggleExtra(id)}
                  />
                ))}
              </motion.div>
            </div>

            {/* Allergens */}
            <AnimatePresence>
              {allergens.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-6 flex items-start gap-2 rounded-2xl border border-saffron/30 bg-saffron/10 p-3 text-sm text-saffron">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" /> Contains: {allergens.join(", ")}
                </motion.div>
              )}
            </AnimatePresence>
            {!isVeg && dish.veg && (
              <p className="mt-3 flex items-center gap-2 text-xs text-chili"><FlameIcon size={12} /> Your add-ons make this dish non-veg.</p>
            )}
          </div>

          {/* Sticky footer */}
          <div className="sticky bottom-0 mt-auto flex items-center gap-3 border-t border-white/10 bg-ink/95 p-5 backdrop-blur">
            <div className="flex items-center gap-1 rounded-full bg-white/10 p-1">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><Minus size={14} /></button>
              <motion.span key={qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-6 text-center font-semibold">{qty}</motion.span>
              <button onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"><Plus size={14} /></button>
            </div>
            <motion.button whileTap={{ scale: 0.96 }} onClick={submit} className="relative flex flex-1 items-center justify-between overflow-hidden rounded-full bg-flame px-6 py-3.5 font-semibold text-white">
              <span className="relative z-10">{existing ? "Update item" : "Add to cart"}</span>
              <span className="relative z-10 font-display text-lg"><AnimatedNumber value={unit * qty} format={fmt} /></span>
              <span className="shine absolute inset-0" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Customizer() {
  const customizing = useUI((s) => s.customizing);
  const close = useUI((s) => s.closeCustomizer);
  const dish = customizing ? DISH_MAP[customizing.dishId] : null;
  return (
    <AnimatePresence>
      {dish && <Panel key={dish.id + (customizing?.lineId ?? "")} dish={dish} lineId={customizing?.lineId} onClose={close} />}
    </AnimatePresence>
  );
}
