import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export default function Footer() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);
  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-white/10 bg-coal px-6 pb-8 pt-20">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-bold">FlashFeast</p>
          <p className="mt-2 text-sm text-cream/60">Every cuisine. Every ingredient. Your call.</p>
        </div>
        <div className="text-sm text-cream/60">
          <p className="mb-2 font-semibold text-cream">Built with</p>
          React · Three.js · Framer Motion · Lenis · Node · PostgreSQL · Redis · Razorpay
        </div>
        <div className="text-sm text-cream/60">
          <p className="mb-2 font-semibold text-cream">Hours</p>
          Kitchens open 10:00 – 02:00 · Avg. delivery 28 min
        </div>
      </div>
      <motion.p style={{ y }} className="pointer-events-none mt-16 select-none text-center font-display text-[18vw] font-extrabold leading-none text-outline">
        FEAST
      </motion.p>
      <p className="mt-6 text-center text-xs text-cream/40">© {new Date().getFullYear()} FlashFeast. Demo project.</p>
    </footer>
  );
}
