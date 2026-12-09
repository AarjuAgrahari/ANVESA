import { HeroSection } from "@/components/home/HeroSection";
import { TrendingResearchSection } from "@/components/home/TrendingResearchSection";
import { ContinueExploringSection } from "@/components/home/ContinueExploringSection";
import { FeaturedDiscoverySection } from "@/components/home/FeaturedDiscoverySection";

export default function HomePage() {
  return (
    <div className="pb-6">
      <HeroSection />
      <TrendingResearchSection />
      <ContinueExploringSection />
      <FeaturedDiscoverySection />
    </div>
  );
}
