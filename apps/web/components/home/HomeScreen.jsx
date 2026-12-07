import { LineGrid } from "@repo/ui/backgrounds";
import { HomeProvider } from "./HomeProvider.jsx";
import { Header } from "./Header.jsx";
import { HeroSection } from "./HeroSection.jsx";
import { OccasionsSection } from "./OccasionsSection.jsx";
import { FeaturedSection } from "./FeaturedSection.jsx";
import { CustomizationSection } from "./CustomizationSection.jsx";
import { FAQSection } from "./FAQSection.jsx";
import { Footer } from "./Footer.jsx";
import { PreviewDialog } from "./PreviewDialog.jsx";

export function HomeScreen() {
  return (
    <HomeProvider>
      <div className="scrapbook-site">
        <LineGrid className="homepage-grid" />
        <Header />
        <main id="main-content" tabIndex={-1} className="homepage">
          <HeroSection />
          <OccasionsSection />
          <FeaturedSection />
          <CustomizationSection />
          <FAQSection />
        </main>
        <Footer />
        <PreviewDialog />
      </div>
    </HomeProvider>
  );
}
