import { HeroAboutStory } from "@/components/story/HeroAboutStory";
import { PortfolioLoader } from "@/components/loader/PortfolioLoader";
import { ScrollAnimations } from "@/components/motion/ScrollAnimations";

export default function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip bg-[var(--bg-canvas)]">
      <PortfolioLoader />
      <ScrollAnimations />
      <HeroAboutStory />
    </main>
  );
}
