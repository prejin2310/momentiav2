import { LayoutGrid, Palette, Eye, Share2 } from "lucide-react";
import { homeContent } from "@repo/content";
import { PaperSticker } from "@repo/ui/components";

const stepIcons = {
  layout: LayoutGrid,
  palette: Palette,
  eye: Eye,
  share: Share2,
};
const tones = ["yellow", "mint", "pink", "lavender"];

export function StudioSteps() {
  return (
    <ol className="studio-guide" role="list">
      {homeContent.process.steps.map((step, index) => {
        const Icon = stepIcons[step.icon];
        return (
          <li key={step.number}>
            <PaperSticker tone={tones[index]} className="studio-guide-marker">
              <span>{step.number}</span>
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
            </PaperSticker>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        );
      })}
    </ol>
  );
}
