import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { OrderStatus } from "../types";
import { DISH_MAP } from "../data/menu";
import { api, type StatsDTO } from "../lib/api";
import { fmt } from "../lib/pricing";
import CountUp from "../components/fx/CountUp";
import Reveal from "../components/fx/Reveal";

const FLOW: OrderStatus[] = ["PAID", "ACCEPTED", "PREPARING", "READY", "PICKED_UP"];

export default function Admin() {
  const [key, setKey] = useState(() => sessionStorage.getItem("ff-admin-key") ?? "");
  const [input, setInput] = useState("");
  const [stats, setStats] = useState<StatsDTO | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!key) return;
    const load = () => api.stats(key).then((s) => { setStats(s); setError(""); }).catch((e: Error) => setError(e.message));
    load();
    const t = setInterval(load, 10_000);
    return () => clearInterval(t);
  }, [key]);

  const advance = async (id: string, status: OrderStatus) => {
    const next = FLOW[FLOW.indexOf(status) + 1];
    if (!next || !stats) return;
    try { await api.setStatus(id, next, key); } catch (e) { setError((e as Error).message); return; }
    setStats({ ...stats, liveOrders: stats.liveOrders.map((o) => (o.id === id ? { ...o, status: next } : o)) });
  };

  if (!stats) return (
    <form className="mx-auto min-h-screen max-w-sm px-6 pt-32" onSubmit={(e) => { e.preventDefault(); sessionStorage.setItem("ff-admin-key", input); setKey(input); }}>
      <h1 className="font-display text-3xl font-extrabold">Kitchen login</h1>
      <input type="password" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Admin key" className="mt-6 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3" />
      {error && <p className="mt-2 text-sm text-chili">{error}</p>}
      <button className="mt-4 w-full rounded-full bg-flame py-3 font-semibold">Open dashboard</button>
    </form>
  );
  const max = Math.max(...stats.byHour.map((b) => b.orders));

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-6 pb-24 pt-32">
      <h1 className="font-display text-5xl font-extrabold">Kitchen dashboard</h1>
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Revenue today", node: <CountUp to={stats.revenueToday} prefix="₹" /> },
          { label: "Orders today", node: <CountUp to={stats.ordersToday} /> },
          { label: "Avg. ticket", node: <CountUp to={stats.avgTicket} prefix="₹" /> },
          { label: "Cancel rate", node: <CountUp to={stats.cancelRate} suffix="%" decimals={1} /> },
        ].map((c, i) => (
          <Reveal key={c.label} delay={i * 0.08} className="glass rounded-3xl p-6">
            <p className="text-xs uppercase tracking-widest text-cream/50">{c.label}</p>
            <p className="mt-2 font-display text-3xl font-extrabold">{c.node}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Reveal className="glass rounded-3xl p-6">
          <p className="mb-6 font-semibold">Orders by hour</p>
          <div className="flex h-56 items-end gap-2">
            {stats.byHour.map((b, i) => (
              <div key={b.hour} className="flex flex-1 flex-col items-center gap-2">
                <motion.div initial={{ height: 0 }} whileInView={{ height: `${(b.orders / max) * 100}%` }} viewport={{ once: true }} transition={{ delay: i * 0.04, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="w-full rounded-t-lg bg-gradient-to-t from-flame to-saffron" title={`${b.orders} orders`} />
                <span className="text-[10px] text-cream/40">{b.hour}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="glass rounded-3xl p-6">
          <p className="mb-4 font-semibold">Top dishes</p>
          {stats.topDishes.map((t) => (
            <div key={t.dishId} className="mb-4">
              <div className="mb-1 flex justify-between text-sm"><span>{DISH_MAP[t.dishId]?.name ?? t.dishId}</span><span className="text-cream/50">{t.qty}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${(t.qty / stats.topDishes[0].qty) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1 }} className="h-full bg-flame" />
              </div>
            </div>
          ))}
        </Reveal>
      </div>

      <h2 className="mt-12 font-display text-3xl font-extrabold">Live orders</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-5">
        {FLOW.map((col) => (
          <div key={col} className="rounded-3xl border border-white/10 p-3">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-widest text-cream/50">{col.replace("_", " ")}</p>
            <div className="space-y-2">
              {stats.liveOrders.filter((o) => o.status === col).map((o) => (
                <motion.button layout layoutId={o.id} key={o.id} onClick={() => advance(o.id, o.status)} className="glass w-full rounded-2xl p-3 text-left text-sm transition hover:border-flame">
                  <p className="font-semibold">#{o.id.slice(0, 6)} · {o.customer}</p>
                  <p className="text-cream/50">{fmt(o.total)}</p>
                  {col !== "PICKED_UP" && <p className="mt-1 text-xs text-flame">Tap to move →</p>}
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
