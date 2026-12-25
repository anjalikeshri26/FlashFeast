import { Link } from "react-router-dom";
import { DISHES } from "../../data/menu";
import DishCard from "../menu/DishCard";
import Reveal from "../fx/Reveal";
import SplitText from "../fx/SplitText";

const FEATURED = ["classic-veg-burger", "margherita", "chicken-biryani", "shoyu-ramen", "burrito-bowl", "fudge-sundae"];

export default function FeaturedDishes() {
  const dishes = DISHES.filter((d) => FEATURED.includes(d.id));
  return (
    <section className="mx-auto max-w-7xl px-6 py-32">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display text-4xl font-extrabold md:text-6xl">
          <SplitText text="Crowd favourites," /> <br />
          <SplitText text="made your way." delay={0.2} className="text-flame" />
        </h2>
        <Reveal delay={0.3}>
          <Link to="/menu" className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold transition hover:bg-cream hover:text-ink">
            Full menu →
          </Link>
        </Reveal>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {dishes.map((d, i) => <DishCard key={d.id} dish={d} index={i} />)}
      </div>
    </section>
  );
}
