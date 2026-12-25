import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import SmartImage from "./SmartImage";

/** Image that drifts inside its frame while scrolling */
export default function ParallaxImage({ src, alt, className = "", strength = 15 }: { src: string; alt: string; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y, scale: 1 + strength / 50 }} className="h-full w-full">
        <SmartImage src={src} alt={alt} className="h-full w-full object-cover" />
      </motion.div>
    </div>
  );
}
