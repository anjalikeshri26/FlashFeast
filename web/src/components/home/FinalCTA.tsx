import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import MagneticButton from "../fx/MagneticButton";
import Marquee from "../fx/Marquee";

export default function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigate();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["10%", "-30%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-30%", "10%"]);
  return (
    <section ref={ref} className="relative overflow-hidden py-32">
      <motion.p style={{ x: x1 }} className="whitespace-nowrap font-display text-[14vw] font-extrabold leading-none">HUNGRY YET? HUNGRY YET?</motion.p>
      <motion.p style={{ x: x2 }} className="whitespace-nowrap font-display text-[14vw] font-extrabold leading-none text-outline">BUILD · ORDER · FEAST</motion.p>
      <div className="mt-14 flex justify-center"><MagneticButton onClick={() => nav("/menu")} className="px-12 py-6 text-lg">Open the menu</MagneticButton></div>
      <div className="mt-20 opacity-60">
        <Marquee fast reverse>
          {["🍔", "🍕", "🍛", "🍜", "🌮", "🍣", "🥙", "🍨"].map((e) => <span key={e} className="text-5xl">{e}</span>)}
        </Marquee>
      </div>
    </section>
  );
}
