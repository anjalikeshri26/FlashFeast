import { CUISINES } from "../../data/cuisines";
import Marquee from "../fx/Marquee";

export default function CuisineMarquee() {
  return (
    <div className="relative z-10 -rotate-2 border-y border-white/10 bg-flame py-5">
      <Marquee>
        {CUISINES.map((c) => (
          <span key={c.id} className="flex items-center gap-10 font-display text-4xl font-extrabold uppercase tracking-tight text-ink md:text-6xl">
            {c.name} <span className="text-cream">✺</span>
          </span>
        ))}
      </Marquee>
    </div>
  );
}
