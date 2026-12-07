import { InvitationPhoto } from "../../components/InvitationSection.jsx";
import { RasterDecoration } from "../../components/RasterDecoration.jsx";
import { CoupleNames, Greeting, RoyalHeading } from "./PalaceLayers.jsx";

export function CouplePortraits({ copy, people, images }) {
  return (
    <section id="portraits" className="rk-section rk-portraits">
      <div className="rk-wrap">
        <RoyalHeading copy={copy.portraits} />
        <div className="rk-portrait-pair">
          {people.map((person, index) => (
            <figure
              key={person.id}
              data-reveal
              style={{ "--rk-stagger": `${index * 120}ms` }}
            >
              <div className="rk-portrait-frame">
                <InvitationPhoto
                  image={{
                    ...images[person.id],
                    alt:
                      images[person.id].alt || copy.gallery[`${person.id}Alt`],
                  }}
                />
              </div>
              <figcaption>
                <p className="rk-eyebrow">{person.role}</p>
                <h3>{person.fullName}</h3>
                <p className="rk-person-home">{person.home}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FamilyInvitation({ copy, people, assets, decorations }) {
  return (
    <section id="invitation" className="rk-section rk-formal">
      <div className="rk-wrap rk-reading">
        <Greeting copy={copy} decorations={decorations} />
        <RoyalHeading copy={copy.invitation} />
        <p className="rk-prose" data-reveal>
          {copy.invitation.introduction}
        </p>
        <CoupleNames people={people} conjunction={copy.couple.conjunction} />
        <p className="rk-eyebrow rk-family-label">
          {copy.invitation.familyHeading}
        </p>
        <div className="rk-families">
          {people.map((person, index) => (
            <div
              key={person.id}
              data-reveal
              style={{ "--rk-stagger": `${index * 120}ms` }}
            >
              <h3>{person.fullName}</h3>
              <p className="rk-fine">{person.familyLabel}</p>
              <p>{person.parents}</p>
              <p className="rk-fine">{person.home}</p>
            </div>
          ))}
        </div>
        <p className="rk-formal-request" data-reveal>
          {copy.invitation.request}
        </p>
        {decorations.lotus && (
          <RasterDecoration
            src={assets.lotus}
            className="rk-lotus-divider"
            parallax
          />
        )}
      </div>
    </section>
  );
}
