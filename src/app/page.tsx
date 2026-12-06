import { HeroAboutStory } from "@/components/story/HeroAboutStory";
import { PortfolioLoader } from "@/components/loader/PortfolioLoader";
import { PortfolioSections } from "@/components/sections/PortfolioSections";

export default function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip bg-[var(--bg-canvas)]">
      <PortfolioLoader />
      <HeroAboutStory />
      <PortfolioSections />
    </main>
  );
}
