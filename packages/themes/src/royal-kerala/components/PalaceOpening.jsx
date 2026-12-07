import { RasterDecoration } from "../../components/RasterDecoration.jsx";
import { PalaceLayers, CoupleNames, Greeting } from "./PalaceLayers.jsx";

export function PalaceOpening({
  copy,
  people,
  settings,
  assets,
  opening,
  onOpen,
}) {
  return (
    <section
      className="rk-opening"
      data-opening={opening}
      aria-labelledby="rk-opening-title"
    >
      <header className="rk-opening-header">
        <p className="rk-edition">{copy.opening.edition}</p>
        <p className="rk-eyebrow">{copy.opening.eyebrow}</p>
      </header>
      <div className="rk-doorway">
        <div className="rk-door-interior" aria-hidden="true">
          <RasterDecoration src={assets.palace} eager />
        </div>
        <div className="rk-doors" aria-hidden="true">
          {["left", "right"].map((side) => (
            <div key={side} className={`rk-door rk-door-${side}`}>
              <img
                src={assets.doors}
                alt=""
                decoding="async"
                draggable={false}
              />
            </div>
          ))}
        </div>
        <PalaceLayers
          assets={assets}
          decorations={settings.decorations}
          opening
        />
        <div className="rk-opening-copy">
          <Greeting copy={copy} decorations={settings.decorations} />
          <CoupleNames
            people={people}
            conjunction={copy.couple.conjunction}
            as="h1"
            className="rk-opening-names"
          />
          <p>{copy.opening.invitation}</p>
        </div>
      </div>
      <button
        className="rk-button rk-open-button"
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-describedby="rk-opening-title"
      >
        {opening ? copy.opening.openingLabel : copy.opening.action}
        <span aria-hidden="true"> →</span>
      </button>
      <span id="rk-opening-title" className="rk-sr-only">
        {copy.opening.invitation}
      </span>
    </section>
  );
}

export function PalaceIntroduction({
  copy,
  people,
  settings,
  assets,
  date,
  nextSection,
}) {
  return (
    <section id="introduction" className="rk-introduction">
      <div className="rk-hero-stage">
        <PalaceLayers assets={assets} decorations={settings.decorations} />
        <div className="rk-hero-copy">
          <Greeting copy={copy} decorations={settings.decorations} />
          <p className="rk-eyebrow" data-reveal>
            {copy.introduction.eyebrow}
          </p>
          <CoupleNames
            people={people}
            conjunction={copy.couple.conjunction}
            as="h1"
          />
          <p className="rk-hero-invitation" data-reveal>
            {copy.introduction.invitation}
          </p>
          {date && (
            <p className="rk-hero-date" data-reveal>
              {date}
            </p>
          )}
        </div>
      </div>
      {nextSection && (
        <a className="rk-scroll-link" href={`#${nextSection}`}>
          {copy.introduction.scrollLabel}
          <span aria-hidden="true">↓</span>
        </a>
      )}
    </section>
  );
}
