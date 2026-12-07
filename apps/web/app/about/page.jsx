import { aboutContent } from "@repo/content";
import { AboutPage } from "../../components/information/AboutPage.jsx";

export const metadata = {
  ...aboutContent.metadata,
  openGraph: { ...aboutContent.metadata, type: "website" },
  twitter: { ...aboutContent.metadata, card: "summary" },
};

export default function About() {
  return <AboutPage />;
}
