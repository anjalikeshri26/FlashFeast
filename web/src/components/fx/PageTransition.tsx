import { motion } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { scrollToTop } from "../../lib/smoothScroll";

/** Orange curtain wipe between pages */
export default function PageTransition({ children }: { children: ReactNode }) {
  useEffect(() => { scrollToTop(); }, []);
  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-[90] origin-bottom bg-flame"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 0 }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div
        className="pointer-events-none fixed inset-0 z-[90] origin-top bg-flame"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.main initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: 0.25 }}>
        {children}
      </motion.main>
    </>
  );
}
