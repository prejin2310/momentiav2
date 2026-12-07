import { RasterDecoration } from "../../components/RasterDecoration.jsx";
import { LetterHeading } from "./LetterTypography.jsx";
import { DecorativeBorder } from "./DecoratedSheet.jsx";

export function CoupleIntroduction({ content, people, palette, headingRef }) {
  return (
    <section id="introduction" className="fb-section fb-introduction">
      <div className="fb-wrap">
        <LetterHeading
          as="h1"
          eyebrow={content.introduction.eyebrow}
          title={content.introduction.title}
          description={content.introduction.description}
        />
        <div className="fb-people" ref={headingRef} tabIndex={-1}>
          {people.map((person, index) => (
            <div
              className="fb-person"
              key={person.fullName}
              data-reveal
              style={{ "--fb-delay": `${index * 140}ms` }}
            >
              <span className="fb-person-role">{person.role}</span>
              <h3>{person.fullName}</h3>
              <p className="fb-person-family-label">{person.familyLabel}</p>
              <p>{person.parents}</p>
              <p className="fb-person-home">{person.home}</p>
            </div>
          ))}
        </div>
        <DecorativeBorder assets={palette.assets} />
        <p className="fb-couple-description" data-reveal>
          {people[0].description}
        </p>
        <RasterDecoration
          src={palette.assets.lotus}
          className="fb-intro-lotus"
        />
      </div>
    </section>
  );
}
