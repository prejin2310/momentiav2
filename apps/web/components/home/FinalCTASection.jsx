import { ArrowUpRight, Smile } from "lucide-react";
import { homeContent } from "@repo/content";
import { Button, TapePhoto } from "@repo/ui/components";
import { WordHighlight } from "@repo/ui/animations";
import { InvitationArtwork } from "./InvitationArtwork.jsx";

export function FinalCTASection() {
  const { closing, labels, scrapbook, designs } = homeContent;
  return (
    <section
      className="closing-section notebook-closing"
      aria-labelledby="closing-heading"
    >
      <div className="page-container">
        <p className="notebook-intro">{scrapbook.finalNote}</p>
        <span className="notebook-smile" aria-hidden="true">
          <Smile size={86} strokeWidth={1} />
        </span>
        <h2 id="closing-heading">{scrapbook.finalTitle}</h2>
        <p className="notebook-closing-line">
          {closing.heading} <WordHighlight>{closing.accent}</WordHighlight>
        </p>
        <Button href="#designs" size="lg">
          {labels.explore}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Button>
        <p className="notebook-closing-note">{closing.reassurance}</p>
        <TapePhoto decorative className="closing-photo closing-photo-left">
          <InvitationArtwork design={designs[1]} />
        </TapePhoto>
        <TapePhoto
          decorative
          tone="pink"
          className="closing-photo closing-photo-right"
        >
          <InvitationArtwork design={designs[2]} />
        </TapePhoto>
      </div>
    </section>
  );
}
