import { ArrowUpRight } from "lucide-react";
import { homeContent } from "@repo/content";
import { homeConfig } from "@repo/config";
import { Button } from "@repo/ui/components";
import { Reveal } from "@repo/ui/animations";

export function CinematicClosingCTA() {
  const copy = homeContent.cinematic.closing;
  return (
    <section className="cinema-closing" aria-labelledby="closing-heading">
      <Reveal className="page-container" amount={.18} distance={28} fade>
        <h2 id="closing-heading">{copy.heading}</h2><p>{copy.description}</p>
        <Button href={homeConfig.templatesHref} size="lg">{copy.action}<ArrowUpRight size={18} aria-hidden="true" /></Button>
      </Reveal>
    </section>
  );
}
