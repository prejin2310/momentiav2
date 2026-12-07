import { Button } from "@repo/ui/components";
import { DecoratedSheet, DecorativeBorder } from "./DecoratedSheet.jsx";
import { CoupleNames, WeddingDateBlock } from "./LetterTypography.jsx";

export function OpeningLetter({
  content,
  people,
  palette,
  settings,
  opening,
  onOpen,
}) {
  const copy = content.opening;
  return (
    <section
      className="fb-opening"
      data-opening={opening}
      aria-label={content.demo.letterLabel}
    >
      <div className="fb-topline">
        <span>{copy.edition}</span>
        <span>{content.wedding.dateLabel}</span>
      </div>
      <DecoratedSheet
        assets={palette.assets}
        decorations={settings.decorations}
        className="fb-opening-sheet"
      >
        <p
          className="fb-blessing"
          lang={content.blessing.language}
          title={content.blessing.translation}
        >
          {content.blessing.text}
        </p>
        <p className="fb-eyebrow fb-opening-eyebrow">{copy.eyebrow}</p>
        <p className="fb-opening-invitation">{copy.invitation}</p>
        <CoupleNames people={people} conjunction={content.couple.conjunction} />
        <DecorativeBorder assets={palette.assets} />
        <WeddingDateBlock wedding={content.wedding} />
        <p className="fb-opening-location">
          {content.venue.name}
          <br />
          <span>{content.venue.address}</span>
        </p>
        <Button
          className="fb-button fb-button-letter"
          onClick={onOpen}
          disabled={opening}
        >
          {opening ? copy.openingLabel : copy.action}
          <span aria-hidden="true">↗</span>
        </Button>
        <p className="fb-letter-note">{copy.dedication}</p>
        <span className="fb-sr-only" role="status">
          {opening ? copy.openingLabel : ""}
        </span>
      </DecoratedSheet>
      <p className="fb-opening-note">{copy.note}</p>
    </section>
  );
}
