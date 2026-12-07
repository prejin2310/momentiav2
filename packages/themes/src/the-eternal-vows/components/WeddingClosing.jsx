import { Button } from "@repo/ui/components";
import {
  BotanicalArt,
  BotanicalDivider,
} from "../../components/BotanicalArt.jsx";
import { InvitationSection } from "../../components/InvitationSection.jsx";

export function WeddingClosing({ content, decorations, onReplay, canReplay }) {
  const { closing: copy, couple, wedding, labels } = content;
  return (
    <>
      <InvitationSection
        id="closing"
        className="ev-closing"
        data-moment="word-highlight"
      >
        {decorations.botanicals && (
          <BotanicalArt
            variant="flower"
            className="ev-closing-botanical"
            asset={decorations.floralAsset}
          />
        )}
        <p className="ev-eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
        <BotanicalDivider />
        <p className="ev-closing-message">{copy.message}</p>
        <p className="ev-signature">{copy.signature}</p>
        <span className="ev-fine">
          {wedding.dateLabel} · {wedding.locationLabel}
        </span>
        {canReplay && (
          <Button className="ev-replay" variant="ghost" onClick={onReplay}>
            {copy.replay}
          </Button>
        )}
        <p className="ev-closing-monogram" aria-hidden="true">
          {couple.monogram}
        </p>
      </InvitationSection>
      <footer className="ev-footer">
        <div>
          <span>{copy.footer}</span>
          <span>{copy.credit}</span>
        </div>
        <div>
          <a
            href={labels.photoCreditUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {labels.photoCredit}
          </a>
          <a href={labels.homeUrl} target="_top">
            {labels.returnHome}
          </a>
        </div>
      </footer>
    </>
  );
}
