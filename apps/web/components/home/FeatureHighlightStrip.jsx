import { homeContent } from "@repo/content";
import { Reveal } from "@repo/ui/animations";

export function FeatureHighlightStrip() {
  return <div className="page-container"><div className="experience-highlights">
    {homeContent.cinematic.highlights.map((item, index) => (
      <Reveal key={item.label} amount={.18} distance={28} fade delay={index * .09}>
        <p><span className="experience-indicator" aria-hidden="true" />{item.label}</p><span>{item.detail}</span>
      </Reveal>
    ))}
  </div></div>;
}
