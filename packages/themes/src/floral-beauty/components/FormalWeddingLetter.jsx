import { DecoratedSheet, DecorativeBorder } from "./DecoratedSheet.jsx";
import { CoupleNames } from "./LetterTypography.jsx";

export function FormalWeddingLetter({ content, people, palette, settings }) {
  const copy = content.invitation;
  return (
    <section id="invitation" className="fb-section fb-formal-section">
      <DecoratedSheet
        assets={palette.assets}
        decorations={settings.decorations}
        className="fb-formal-sheet"
        lamps
      >
        <p className="fb-eyebrow" data-reveal>
          {copy.eyebrow}
        </p>
        <h2 className="fb-formal-heading" data-reveal>
          {copy.title}
        </h2>
        <DecorativeBorder assets={palette.assets} />
        <p className="fb-formal-introduction" data-reveal>
          {copy.introduction}
        </p>
        <CoupleNames
          as="p"
          people={people}
          conjunction={content.couple.conjunction}
        />
        <p className="fb-family-heading" data-reveal>
          {copy.familyHeading}
        </p>
        <div className="fb-letter-families">
          {people.map((person) => (
            <div key={person.fullName} data-reveal>
              <p>{person.parents}</p>
              <span>{person.home}</span>
            </div>
          ))}
        </div>
        <DecorativeBorder assets={palette.assets} />
        <p className="fb-formal-request" data-reveal>
          {copy.request}
        </p>
        <p className="fb-letter-note">{copy.footer}</p>
      </DecoratedSheet>
    </section>
  );
}
