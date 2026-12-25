import { motion } from "framer-motion";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { DISH_MAP } from "../data/menu";
import { api } from "../lib/api";
import { DELIVERY_FEE, TAX_RATE, describeLine, fmt } from "../lib/pricing";
import { openRazorpay } from "../lib/razorpay";
import { uid } from "../lib/uid";
import { cartSubtotal, useCart } from "../store/cart";
import { useAuth } from "../store/auth";
import SmartImage from "../components/fx/SmartImage";
import Reveal from "../components/fx/Reveal";

export default function Checkout() {
  const { lines, clear } = useCart();
  const nav = useNavigate();
  const [form, setForm] = useState(() => { const u = useAuth.getState().user; return { name: u?.name ?? "", phone: u?.phone ?? "", address: u?.address ?? "" }; });
  const user = useAuth((s) => s.user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // one idempotency key per checkout attempt → double clicks never create two orders
  const idemKey = useMemo(() => uid(), [lines, form.address]);

  const subtotal = cartSubtotal(lines);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax + (lines.length ? DELIVERY_FEE : 0);
  const valid = form.name.trim().length > 1 && /^[6-9]\d{9}$/.test(form.phone) && form.address.trim().length > 8;

  const pay = async () => {
    if (!window.confirm(`Confirm order of ${fmt(total)}?\n\nDeliver to: ${form.address}`)) return;
    setError("");
    setBusy(true);
    try {
      const co = await api.checkout(lines, form, idemKey);
      await openRazorpay({
        keyId: co.keyId,
        amount: co.amount,
        orderId: co.razorpayOrderId,
        name: form.name,
        phone: form.phone,
        onSuccess: async (r) => {
          await api.verifyPayment(r);
          clear();
          nav(`/order/${co.orderId}`);
        },
        onDismiss: () => setBusy(false),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setBusy(false);
    }
  };

  if (!user) return <Navigate to="/login" state={{ from: "/checkout" }} replace />;

  if (!lines.length) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <h1 className="font-display text-4xl font-extrabold">Your cart is empty</h1>
          <Link to="/menu" className="mt-6 inline-block rounded-full bg-flame px-6 py-3 font-semibold">Browse the menu</Link>
        </div>
      </div>
    );
  }

  const input = "w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none transition focus:border-flame focus:bg-white/10";

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl gap-10 px-6 pb-24 pt-32 md:grid-cols-[1fr_420px]">
      <Reveal>
        <h1 className="font-display text-5xl font-extrabold">Checkout</h1>
        <div className="mt-8 space-y-4">
          <input className={input} placeholder="Full name" readOnly value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={input} placeholder="Mobile (10 digits)" inputMode="numeric" maxLength={10} readOnly value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} />
          <textarea className={`${input} min-h-28`} placeholder="Delivery address for this order" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="mt-6 flex items-center gap-2 text-sm text-cream/50"><ShieldCheck size={16} className="text-basil" /> Stock is held for you for 10 minutes while you pay.</div>
      </Reveal>

      <Reveal delay={0.15} className="glass h-fit rounded-3xl p-6 md:sticky md:top-28">
        <h2 className="mb-4 font-display text-xl font-bold">Order summary</h2>
        <div data-lenis-prevent className="no-scrollbar max-h-72 space-y-3 overflow-y-auto">
          {lines.map((l) => {
            const d = DISH_MAP[l.dishId];
            return (
              <div key={l.lineId} className="flex gap-3">
                <SmartImage src={d.image} alt={d.name} className="h-14 w-14 rounded-xl object-cover" />
                <div className="flex-1 text-sm">
                  <div className="flex justify-between"><span className="font-semibold">{l.qty} × {d.name}</span><span>{fmt(l.unitPrice * l.qty)}</span></div>
                  <p className="text-xs text-cream/50">{describeLine(l.removed, l.added)}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-cream/60"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
          <div className="flex justify-between text-cream/60"><span>GST (5%)</span><span>{fmt(tax)}</span></div>
          <div className="flex justify-between text-cream/60"><span>Delivery</span><span>{fmt(DELIVERY_FEE)}</span></div>
          <div className="flex justify-between pt-2 font-display text-xl font-bold"><span>Total</span><span className="text-saffron">{fmt(total)}</span></div>
        </div>
        {error && <p className="mt-3 text-sm text-chili">{error}</p>}
        <motion.button whileTap={{ scale: 0.97 }} disabled={!valid || busy} onClick={pay} className="relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-flame py-4 font-semibold disabled:opacity-40">
          {busy ? <Loader2 className="animate-spin" size={18} /> : <Lock size={16} />} Pay {fmt(total)}
          <span className="shine absolute inset-0" />
        </motion.button>
      </Reveal>
    </div>
  );
}
