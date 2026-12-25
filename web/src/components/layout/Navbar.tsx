import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ShoppingBag, Flame } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { cartCount, useCart } from "../../store/cart";

const links = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/admin", label: "Kitchen" },
];

export default function Navbar() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const count = cartCount(lines);

  // Hide on scroll down, reveal on scroll up
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 200);
    setSolid(y > 40);
  });

  return (
    <motion.header
      animate={{ y: hidden ? -110 : 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-3 z-50 px-4"
    >
      <nav className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-3 transition-colors duration-500 ${solid ? "glass shadow-2xl" : "bg-transparent"}`}>
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <motion.span whileHover={{ rotate: -20, scale: 1.2 }} className="grid h-9 w-9 place-items-center rounded-full bg-flame">
            <Flame size={18} />
          </motion.span>
          Flash<span className="text-flame">Feast</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className="relative px-4 py-2 text-sm font-medium">
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/10" transition={{ type: "spring", bounce: 0.25, duration: 0.6 }} />
                  )}
                  <span className="relative">{l.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <Link to="/login" className="ml-auto mr-4 text-sm font-medium md:ml-0">Account</Link>
        <button onClick={() => setOpen(true)} className="relative flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink transition hover:scale-105">
          <ShoppingBag size={16} /> Cart
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0, y: -10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0 }}
                className="absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-flame px-1 text-xs text-white"
              >
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </nav>
      <div className="glass mx-auto mt-2 flex w-fit gap-5 rounded-full px-5 py-2 text-sm md:hidden">
        {links.map((l) => <NavLink key={l.to} to={l.to} end>{l.label}</NavLink>)}
      </div>
    </motion.header>
  );
}
