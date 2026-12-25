import { motion, useMotionValue, useSpring } from "framer-motion";
import type { ReactNode, MouseEvent } from "react";

export default function MagneticButton({
  children, onClick, className = "",
}: { children: ReactNode; onClick?: () => void; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 15 });
  const sy = useSpring(y, { stiffness: 250, damping: 15 });

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.35);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };

  return (
    <motion.button
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.94 }}
      className={`relative overflow-hidden rounded-full bg-flame px-8 py-4 font-semibold text-white shadow-[0_10px_40px_-10px_#ff5a1f] ${className}`}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      <span className="shine absolute inset-0" />
    </motion.button>
  );
}
