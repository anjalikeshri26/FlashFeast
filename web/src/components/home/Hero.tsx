import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, Sparkles } from "lucide-react";
import { lazy, Suspense, useRef } from "react";
import { useNavigate } from "react-router-dom";
import MagneticButton from "../fx/MagneticButton";
import SplitText from "../fx/SplitText";

const HeroScene = lazy(() => import("../three/HeroScene"));

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const explode = useSpring(useTransform(scrollYProgress, [0, 0.7], [0, 1]), { stiffness: 80, damping: 20 });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.4]);

  return (
    <section ref={ref} className="relative h-[180vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* glowing backdrop */}
        <motion.div style={{ scale: bgScale }} className="absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ff5a1f55_0%,#e6394622_35%,transparent_70%)] blur-2xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </motion.div>

        <div className="relative mx-auto grid h-full max-w-7xl items-center gap-6 px-6 pt-20 md:grid-cols-2">
          <motion.div style={{ y: textY, opacity: textOpacity }} className="z-10">
            <motion.span
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.2em]"
            >
              <Sparkles size={14} className="text-saffron" /> 8 cuisines · 70+ ingredients
            </motion.span>
            <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
              <SplitText text="Build your plate." delay={0.4} />
              <br />
              <SplitText text="Layer by layer." delay={0.65} className="bg-gradient-to-r from-flame via-chili to-saffron bg-clip-text text-transparent" />
            </h1>
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
              className="mt-6 max-w-md text-lg text-cream/70"
            >
              See every ingredient in 3D. Drop the onions, double the cheese, add jalapeños — and watch your dish rebuild itself before you order.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }} className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton onClick={() => nav("/menu")}>Start building</MagneticButton>
              <span className="flex items-center gap-2 text-sm text-cream/50">
                <ArrowDown size={16} className="animate-bounce" /> Scroll to explode the burger
              </span>
            </motion.div>
          </motion.div>

          <div className="absolute inset-0 md:relative md:h-[80vh]">
            <Suspense fallback={null}>
              <HeroScene progress={explode} />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
