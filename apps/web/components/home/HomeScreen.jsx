import { LineGrid } from "@repo/ui/backgrounds";
import { HomeProvider } from "./HomeProvider.jsx";
import { CinematicHero } from "./CinematicHero.jsx";
import { FeatureHighlightStrip } from "./FeatureHighlightStrip.jsx";
import { CinematicClosingCTA } from "./CinematicClosingCTA.jsx";
import { getCinematicTemplates } from "./cinematic-templates.js";
import { OccasionsSection } from "./OccasionsSection.jsx";
import { FeaturedSection } from "./FeaturedSection.jsx";
import { CustomizationSection } from "./CustomizationSection.jsx";
import { FAQSection } from "./FAQSection.jsx";
import { Footer } from "./Footer.jsx";
import { PreviewDialog } from "./PreviewDialog.jsx";

export function HomeScreen() {
  const templates = getCinematicTemplates();
  return (
    <HomeProvider>
      <div className="scrapbook-site">
        <LineGrid className="homepage-grid" />
        <main id="main-content" tabIndex={-1} className="homepage cinematic-homepage">
          <CinematicHero templates={templates} />
          <FeatureHighlightStrip />
          <OccasionsSection />
          <FeaturedSection />
          <CustomizationSection />
          <FAQSection />
          <CinematicClosingCTA />
        </main>
        <Footer />
        <PreviewDialog />
      </div>
    </HomeProvider>
  );
}
