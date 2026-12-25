import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CUISINES } from "../../data/cuisines";
import { DISHES } from "../../data/menu";
import SmartImage from "../fx/SmartImage";
import type { Cuisine } from "../../types";

function CuisineCard({ c, i, progress }: { c: Cuisine; i: number; progress: MotionValue<number> }) {
  const nav = useNavigate();
  // each image drifts sideways inside its card while the row slides → depth illusion
  const imgX = useTransform(progress, [0, 1], ["-12%", "12%"]);
  const count = DISHES.filter((d) => d.cuisine === c.id).length;
  return (
    <motion.button
      onClick={() => nav(`/menu?cuisine=${c.id}`)}
      whileHover={{ y: -12 }}
      transition={{ type: "spring", stiffness: 250, damping: 20 }}
      className="group relative h-[62vh] w-[78vw] shrink-0 overflow-hidden rounded-[2rem] text-left sm:w-[46vw] lg:w-[30vw]"
    >
      <motion.div style={{ x: imgX, scale: 1.3 }} className="absolute inset-0">
        <SmartImage src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      <span className="absolute left-6 top-6 font-display text-7xl font-extrabold text-white/15">0{i + 1}</span>
      <div className="absolute inset-x-6 bottom-6">
        <span className="mb-3 inline-block h-1 w-12 rounded-full transition-all duration-500 group-hover:w-24" style={{ background: c.accent }} />
        <h3 className="font-display text-4xl font-extrabold">{c.name}</h3>
        <p className="mt-1 text-cream/70">{c.tagline}</p>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-cream/60">{count} dishes</span>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition-transform duration-500 group-hover:rotate-45">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}

/** Vertical scroll drives a horizontal slide of cuisine cards (pinned section) */
export default function HorizontalCuisines() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useLayoutEffect(() => {
    const measure = () => track.current && setDistance(track.current.scrollWidth - window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <section ref={section} style={{ height: `calc(100vh + ${distance}px)` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-8 flex w-full max-w-7xl items-end justify-between px-6">
          <h2 className="font-display text-4xl font-extrabold md:text-6xl">
            Travel the world <br /><span className="text-outline">one plate at a time</span>
          </h2>
          <motion.div className="hidden h-1 w-48 overflow-hidden rounded-full bg-white/10 md:block">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-flame" />
          </motion.div>
        </div>
        <motion.div ref={track} style={{ x }} className="flex gap-6 px-6 will-change-transform">
          {CUISINES.map((c, i) => <CuisineCard key={c.id} c={c} i={i} progress={scrollYProgress} />)}
        </motion.div>
      </div>
    </section>
  );
}
