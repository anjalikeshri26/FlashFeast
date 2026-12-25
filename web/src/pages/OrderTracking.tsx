import { motion } from "framer-motion";
import { Check, ChefHat, Package, Bike, Receipt, CircleCheckBig } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import type { OrderStatus } from "../types";
import { API_URL, api } from "../lib/api";

const STAGES: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: "PAID", label: "Payment confirmed", icon: Receipt },
  { status: "ACCEPTED", label: "Kitchen accepted", icon: CircleCheckBig },
  { status: "PREPARING", label: "Being prepared", icon: ChefHat },
  { status: "READY", label: "Packed & ready", icon: Package },
  { status: "PICKED_UP", label: "On the way", icon: Bike },
];

export default function OrderTracking() {
  const { id = "" } = useParams();
  const [status, setStatus] = useState<OrderStatus>("PAID");
  const [eta, setEta] = useState(28);
  const idx = Math.max(0, STAGES.findIndex((s) => s.status === status));

  useEffect(() => {
    api.order(id).then((o) => { setStatus(o.status); setEta(o.etaMinutes); }).catch(() => {});
    const socket = io(API_URL || window.location.origin, { query: { orderId: id } });
    socket.on("order:status", (p: { orderId: string; status: OrderStatus; etaMinutes: number }) => {
      if (p.orderId === id) { setStatus(p.status); setEta(p.etaMinutes); }
    });
    return () => { socket.disconnect(); };
  }, [id]);

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 pb-24 pt-32">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-basil">
        <Check size={48} />
      </motion.div>
      <h1 className="mt-6 text-center font-display text-4xl font-extrabold md:text-5xl">{status === "CANCELLED" ? "Order cancelled" : status === "EXPIRED" ? "Payment window expired" : status === "PENDING_PAYMENT" ? "Awaiting payment" : "Order placed!"}</h1>
      <p className="mt-2 text-center text-cream/60">Order #{id.slice(0, 13)}</p>

      {["CANCELLED", "EXPIRED"].includes(status) && <p className="mt-4 text-center text-saffron">Any amount paid will be refunded to the original payment method.</p>}
      <div hidden={["CANCELLED", "EXPIRED", "PENDING_PAYMENT"].includes(status)} className="glass mt-10 rounded-3xl p-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-cream/50">Arriving in</p>
            <motion.p key={eta} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-5xl font-extrabold text-saffron">{eta} min</motion.p>
          </div>
          <p className="text-right text-sm text-cream/60">{STAGES[idx].label}</p>
        </div>

        <div className="relative">
          <div className="absolute left-6 top-6 h-[calc(100%-48px)] w-0.5 bg-white/10" />
          <motion.div className="absolute left-6 top-6 w-0.5 origin-top bg-flame" animate={{ height: `calc(${(idx / (STAGES.length - 1)) * 100}% - ${(idx / (STAGES.length - 1)) * 48}px)` }} transition={{ duration: 0.8 }} />
          <div className="space-y-6">
            {STAGES.map((s, i) => {
              const done = i <= idx;
              const Icon = s.icon;
              return (
                <div key={s.status} className="relative flex items-center gap-4">
                  <motion.span animate={{ scale: i === idx ? [1, 1.15, 1] : 1, backgroundColor: done ? "#ff5a1f" : "rgba(255,255,255,0.08)" }} transition={{ repeat: i === idx ? Infinity : 0, duration: 1.6 }} className="relative z-10 grid h-12 w-12 place-items-center rounded-full">
                    <Icon size={20} />
                  </motion.span>
                  <span className={done ? "font-semibold" : "text-cream/40"}>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-8 text-center"><Link to="/menu" className="text-sm text-flame underline-offset-4 hover:underline">Order something else</Link></div>
    </div>
  );
}
