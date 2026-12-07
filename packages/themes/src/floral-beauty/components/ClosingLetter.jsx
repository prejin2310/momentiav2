import { Button } from "@repo/ui/components";
import { DecoratedSheet, DecorativeBorder } from "./DecoratedSheet.jsx";

export function ClosingLetter({
  content,
  people,
  palette,
  settings,
  onReplay,
}) {
  const copy = content.closing;
  return (
    <>
      <section id="closing" className="fb-section fb-closing">
        <DecoratedSheet
          assets={palette.assets}
          decorations={settings.decorations}
        >
          <p className="fb-blessing" lang={content.blessing.language}>
            {content.blessing.text}
          </p>
          <p className="fb-eyebrow" data-reveal>
            {copy.eyebrow}
          </p>
          <h2 data-reveal>{copy.title}</h2>
          <DecorativeBorder assets={palette.assets} />
          <p className="fb-closing-message" data-reveal>
            {copy.message}
          </p>
          <p className="fb-letter-note">{copy.signOff}</p>
          <p className="fb-signature">
            {people
              .map((person) => person.name)
              .join(` ${content.couple.conjunction} `)}
          </p>
          <p className="fb-letter-note">{copy.footer}</p>
          {settings.sections.opening && (
            <Button className="fb-button fb-button-letter" onClick={onReplay}>
              {copy.replay}
            </Button>
          )}
        </DecoratedSheet>
      </section>
      <footer className="fb-footer">
        <p>{copy.credit}</p>
        <a href={copy.photoCreditUrl} target="_blank" rel="noopener noreferrer">
          {copy.photoCredit}
        </a>
      </footer>
    </>
  );
}
