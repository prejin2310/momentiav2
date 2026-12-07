import { LineGrid } from "@repo/ui/backgrounds";
import { HomeProvider } from "../home/HomeProvider.jsx";
import { Header } from "../home/Header.jsx";
import { Footer } from "../home/Footer.jsx";
import "./information.css";

/** Reuses the homepage chrome and its existing navigation preferences. */
export function SitePageShell({ children, className = "" }) {
  return (
    <HomeProvider>
      <div id="top" className={`scrapbook-site information-site ${className}`}>
        <LineGrid className="homepage-grid" />
        <Header />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </div>
    </HomeProvider>
  );
}
