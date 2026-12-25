import Hero from "../components/home/Hero";
import CuisineMarquee from "../components/home/CuisineMarquee";
import HorizontalCuisines from "../components/home/HorizontalCuisines";
import FeaturedDishes from "../components/home/FeaturedDishes";
import HowItWorks from "../components/home/HowItWorks";
import FlashDeal from "../components/home/FlashDeal";
import FinalCTA from "../components/home/FinalCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <CuisineMarquee />
      <HorizontalCuisines />
      <FeaturedDishes />
      <HowItWorks />
      <FlashDeal />
      <FinalCTA />
    </>
  );
}
