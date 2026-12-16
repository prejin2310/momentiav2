import { Check } from "lucide-react";
import { homeContent } from "@repo/content";

export function HeroContent() {
  const copy = homeContent.cinematic;
  return (
    <div className="cinema-copy">
      <h1 id="hero-heading" className="cinema-reveal" style={{ "--reveal-order": 1 }}>{copy.heading}</h1>
      <ul className="cinema-features cinema-reveal" style={{ "--reveal-order": 2 }}>
        {copy.features.map((label) => <li key={label}><Check size={14} aria-hidden="true" />{label}</li>)}
      </ul>
    </div>
  );
}
