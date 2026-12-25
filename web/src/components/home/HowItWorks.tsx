import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { Layers3, MousePointerClick, Bike } from "lucide-react";

const STEPS = [
  { icon: MousePointerClick, title: "Pick any dish", body: "Burgers, biryani, ramen, tacos — 8 cuisines, one cart.", color: "#ff5a1f" },
  { icon: Layers3, title: "Rebuild it in 3D", body: "Tap an ingredient to drop it in or lift it out. Price, calories and allergens update live.", color: "#ffb703" },
  { icon: Bike, title: "Track it live", body: "Watch your order move from the kitchen to your door in real time.", color: "#2d9c5a" },
];

function StepCard({ i, progress, step }: { i: number; progress: MotionValue<number>; step: (typeof STEPS)[number] }) {
  const n = STEPS.length;
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - i) * 0.05]);
  const Icon = step.icon;
  return (
    <div className="sticky flex h-screen items-center justify-center" style={{ top: i * 28 }}>
      <motion.div
        style={{ scale }}
        className="relative flex h-[60vh] w-full max-w-4xl flex-col justify-between overflow-hidden rounded-[2.5rem] border border-white/10 p-10 md:p-14"
      >
        <div className="absolute inset-0 -z-10" style={{ background: `linear-gradient(135deg, ${step.color}, #171412 70%)` }} />
        <div className="flex items-center justify-between">
          <span className="font-display text-8xl font-extrabold text-white/20">0{i + 1}</span>
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/15 backdrop-blur"><Icon size={30} /></span>
        </div>
        <div>
          <h3 className="font-display text-4xl font-extrabold md:text-6xl">{step.title}</h3>
          <p className="mt-4 max-w-lg text-lg text-cream/80">{step.body}</p>
        </div>
      </motion.div>
    </div>
  );
}

/** Stacking sticky cards that shrink as the next one slides over */
export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section ref={ref} className="relative px-6">
      <h2 className="mx-auto max-w-4xl pt-24 text-center font-display text-4xl font-extrabold md:text-6xl">How it works</h2>
      {STEPS.map((s, i) => <StepCard key={s.title} i={i} step={s} progress={scrollYProgress} />)}
    </section>
  );
}
