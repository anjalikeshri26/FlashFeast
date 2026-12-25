import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { useSmoothScroll } from "./lib/smoothScroll";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ScrollProgress from "./components/fx/ScrollProgress";
import PageTransition from "./components/fx/PageTransition";
import CartDrawer from "./components/cart/CartDrawer";
import Customizer from "./components/customizer/Customizer";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import Login from "./pages/Login";
import Admin from "./pages/Admin";

export default function App() {
  useSmoothScroll();
  const location = useLocation();
  const page = (el: JSX.Element) => <PageTransition>{el}</PageTransition>;

  return (
    <div className="grain">
      <ScrollProgress />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={page(<Home />)} />
          <Route path="/menu" element={page(<Menu />)} />
          <Route path="/checkout" element={page(<Checkout />)} />
          <Route path="/order/:id" element={page(<OrderTracking />)} />
          <Route path="/login" element={page(<Login />)} />
          <Route path="/admin" element={page(<Admin />)} />
          <Route path="*" element={page(<Home />)} />
        </Routes>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <Customizer />
    </div>
  );
}
