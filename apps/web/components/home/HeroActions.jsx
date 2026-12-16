import { ArrowUpRight } from "lucide-react";
import { Button } from "@repo/ui/components";
import { homeConfig } from "@repo/config";
import { homeContent } from "@repo/content";

export function HeroActions() {
  const copy = homeContent.cinematic;
  return (
    <div className="cinema-actions cinema-reveal" style={{ "--reveal-order": 3 }}>
      <Button href={homeConfig.templatesHref} size="lg">
        {copy.explore}<ArrowUpRight size={18} aria-hidden="true" />
      </Button>
      <Button href={homeConfig.guideHref} variant="outline" size="lg">{copy.guide}</Button>
    </div>
  );
}
