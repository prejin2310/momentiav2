import { formatEventTime } from "../../content.js";
import { InvitationPhoto } from "../../components/InvitationSection.jsx";
import { RasterDecoration } from "../../components/RasterDecoration.jsx";
import { CoupleNames, RoyalHeading } from "./PalaceLayers.jsx";

/** Customer links are restricted to ordinary web destinations. */
export function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function WeddingVenue({ copy, image, assets, decorations }) {
  const directions = webUrl(copy.directionsUrl);
  return (
    <section id="venue" className="rk-section rk-venue">
      <div className="rk-wrap">
        <RoyalHeading copy={copy} />
        <div className="rk-venue-layout">
          <div className="rk-venue-image" data-reveal>
            <InvitationPhoto
              image={{ ...image, alt: image.alt || copy.name }}
            />
            {decorations.lotus && (
              <RasterDecoration
                src={assets.lotus}
                className="rk-venue-lotus"
                parallax
              />
            )}
          </div>
          <div className="rk-venue-copy" data-reveal>
            <h3>{copy.name}</h3>
            <address>{copy.address}</address>
            <p className="rk-prose">{copy.description}</p>
            {directions && (
              <a
                href={directions}
                className="rk-button"
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.directionsLabel}
                <span aria-hidden="true"> ↗</span>
              </a>
            )}
            <p className="rk-fine">{copy.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function EventSchedule({ copy, locale = "en-IN" }) {
  return (
    <section id="events" className="rk-section rk-events">
      <div className="rk-wrap rk-reading">
        <RoyalHeading copy={copy} />
        <ol className="rk-schedule">
          {copy.items.map((event, index) => (
            <li
              key={event.id ?? `${event.title}-${index}`}
              data-reveal
              style={{ "--rk-stagger": `${Math.min(index, 4) * 100}ms` }}
            >
              {event.date && <time dateTime={event.date}>{event.date}</time>}
              <p className="rk-event-time">
                {formatEventTime(event.time, locale)}
              </p>
              <div>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="rk-fine">{copy.footer}</p>
      </div>
    </section>
  );
}

export function WeddingClosing({
  copy,
  people,
  assets,
  decorations,
  replay,
  showReplay,
  introductionVisible,
}) {
  return (
    <section id="closing" className="rk-section rk-closing">
      <div className="rk-wrap rk-reading">
        {decorations.lotus && (
          <RasterDecoration
            src={assets.lotus}
            className="rk-closing-lotus"
            parallax
          />
        )}
        <RoyalHeading copy={copy.closing} />
        <p className="rk-prose" data-reveal>
          {copy.closing.message}
        </p>
        <p className="rk-fine rk-signoff">{copy.closing.signOff}</p>
        <CoupleNames
          people={people}
          conjunction={copy.couple.conjunction}
          className="rk-signature"
        />
        {showReplay ? (
          <button type="button" className="rk-text-button" onClick={replay}>
            {copy.closing.replay} <span aria-hidden="true">↺</span>
          </button>
        ) : (
          <a
            className="rk-text-button"
            href={introductionVisible ? "#introduction" : "#royal-invitation"}
          >
            {copy.labels.backToTop} ↑
          </a>
        )}
        <p className="rk-credit">{copy.closing.credit}</p>
      </div>
    </section>
  );
}
