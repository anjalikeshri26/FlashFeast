import { AnimatePresence, motion } from "framer-motion";
import { Minus, Pencil, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DISH_MAP } from "../../data/menu";
import { describeLine, fmt } from "../../lib/pricing";
import { getLenis } from "../../lib/smoothScroll";
import { cartSubtotal, useCart } from "../../store/cart";
import { useUI } from "../../store/ui";
import SmartImage from "../fx/SmartImage";

export default function CartDrawer() {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const openCustomizer = useUI((s) => s.openCustomizer);
  const nav = useNavigate();
  const subtotal = cartSubtotal(lines);

  useEffect(() => {
    if (open) getLenis()?.stop(); else getLenis()?.start();
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[65] bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            className="fixed inset-y-0 right-0 z-[66] flex w-full max-w-md flex-col border-l border-white/10 bg-ink"
          >
            <div className="flex items-center justify-between p-6">
              <h2 className="font-display text-2xl font-extrabold">Your feast</h2>
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 transition hover:rotate-90"><X size={18} /></button>
            </div>

            <div data-lenis-prevent className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-6">
              {lines.length === 0 && (
                <div className="grid h-full place-items-center text-center text-cream/50">
                  <div>
                    <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }}><ShoppingBag size={48} className="mx-auto mb-4" /></motion.div>
                    Your cart is hungry.
                  </div>
                </div>
              )}
              <AnimatePresence initial={false}>
                {lines.map((l) => {
                  const d = DISH_MAP[l.dishId];
                  if (!d) return null;
                  return (
                    <motion.div key={l.lineId} layout initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60, height: 0 }} className="glass flex gap-4 rounded-2xl p-3">
                      <SmartImage src={d.image} alt={d.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-tight">{d.name}</p>
                          <p className="font-semibold text-saffron">{fmt(l.unitPrice * l.qty)}</p>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-cream/50">{describeLine(l.removed, l.added)}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-full bg-white/10 p-0.5">
                            <button onClick={() => setQty(l.lineId, l.qty - 1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10"><Minus size={12} /></button>
                            <span className="w-5 text-center text-sm">{l.qty}</span>
                            <button onClick={() => setQty(l.lineId, l.qty + 1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10"><Plus size={12} /></button>
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => { setOpen(false); openCustomizer(l.dishId, l.lineId); }} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10" title="Edit ingredients"><Pencil size={14} /></button>
                            <button onClick={() => remove(l.lineId)} className="grid h-8 w-8 place-items-center rounded-full text-chili hover:bg-white/10" title="Remove"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {lines.length > 0 && (
              <div className="border-t border-white/10 p-6">
                <div className="mb-4 flex justify-between text-lg"><span>Subtotal</span><span className="font-display font-bold">{fmt(subtotal)}</span></div>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => { setOpen(false); nav("/checkout"); }} className="relative w-full overflow-hidden rounded-full bg-flame py-4 font-semibold">
                  <span className="relative z-10">Checkout</span><span className="shine absolute inset-0" />
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
