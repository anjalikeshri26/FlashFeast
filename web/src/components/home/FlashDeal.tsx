import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Zap } from "lucide-react";
import { useUI } from "../../store/ui";
import { photo } from "../../lib/images";
import SmartImage from "../fx/SmartImage";
import MagneticButton from "../fx/MagneticButton";

/** Image zooms from a card to full-bleed as it scrolls in */
export default function FlashDeal() {
  const ref = useRef<HTMLDivElement>(null);
  const open = useUI((s) => s.openCustomizer);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.7, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [64, 24]);

  return (
    <section ref={ref} className="px-4 py-24">
      <motion.div style={{ scale, borderRadius: radius }} className="relative mx-auto h-[85vh] max-w-7xl overflow-hidden">
        <SmartImage src={photo("photo-1513104890138-7c749659a591", 1800)} alt="Flash deal pizza" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
        <div className="relative flex h-full max-w-xl flex-col justify-center p-10 md:p-16">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-saffron px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-ink">
            <Zap size={14} /> Customer favourite
          </span>
          <h2 className="font-display text-5xl font-extrabold leading-none md:text-7xl">Farmhouse Pizza<br /><span className="text-saffron">@ ₹349</span></h2>
          <p className="mt-4 text-cream/70">Capsicum, mushrooms, olives and sweet corn. Make it yours.</p>
          <div className="mt-8"><MagneticButton onClick={() => open("farmhouse")}>Customise yours</MagneticButton></div>
        </div>
      </motion.div>
    </section>
  );
}
