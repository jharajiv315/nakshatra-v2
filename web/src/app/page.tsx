import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import WhyNowSection from "@/components/WhyNowSection";
import GapTableSection from "@/components/GapTableSection";
import KundliDemoSection from "@/components/KundliDemoSection";
import RuleExplorerSection from "@/components/RuleExplorerSection";
import ArchitectureSection from "@/components/ArchitectureSection";
import RoadmapSection from "@/components/RoadmapSection";
import Footer from "@/components/Footer";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <WhyNowSection />
        <GapTableSection />
        <ErrorBoundary label="KundliDemoSection">
          <KundliDemoSection />
        </ErrorBoundary>
        <ErrorBoundary label="RuleExplorerSection">
          <RuleExplorerSection />
        </ErrorBoundary>
        <ArchitectureSection />
        <RoadmapSection />
      </main>
      <Footer />
    </div>
  );
}
