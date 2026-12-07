import { formatEventTime } from "../../content.js";
import { Button } from "@repo/ui/components";
import { RasterDecoration } from "../../components/RasterDecoration.jsx";
import { LetterHeading } from "./LetterTypography.jsx";
import { DecorativeBorder } from "./DecoratedSheet.jsx";

export function WeddingVenue({ copy, palette, decorations }) {
  return (
    <section id="venue" className="fb-section fb-venue">
      <div className="fb-wrap">
        <LetterHeading eyebrow={copy.eyebrow} title={copy.title} />
        <div
          className="fb-venue-composition"
          data-reveal
          data-lamps={decorations.lamps}
        >
          {decorations.lamps && (
            <RasterDecoration
              src={palette.assets.lamp}
              className="fb-venue-lamp fb-venue-lamp-left"
            />
          )}
          <div className="fb-venue-copy">
            <h3>{copy.name}</h3>
            <p className="fb-address">{copy.address}</p>
            <DecorativeBorder assets={palette.assets} />
            <p>{copy.description}</p>
            <p className="fb-fine">{copy.note}</p>
            {copy.directionsUrl && (
              <Button
                className="fb-button"
                href={copy.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.directionsLabel}
                <span aria-hidden="true">↗</span>
              </Button>
            )}
          </div>
          {decorations.lamps && (
            <RasterDecoration
              src={palette.assets.lamp}
              className="fb-venue-lamp fb-venue-lamp-right"
            />
          )}
        </div>
      </div>
    </section>
  );
}

export function WeddingEvents({ copy, palette }) {
  return (
    <section id="events" className="fb-section fb-events">
      <div className="fb-wrap">
        <LetterHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
        />
        <ol className="fb-events-list">
          {copy.items.map((event, index) => (
            <li
              key={event.id ?? `${event.title}-${index}`}
              data-reveal
              style={{ "--fb-delay": `${index * 100}ms` }}
            >
              <RasterDecoration
                src={palette.assets[event.ornament] ?? palette.assets.lotus}
                className="fb-event-image"
              />
              <div>
                {event.date && <time dateTime={event.date}>{event.date}</time>}
                <span className="fb-event-time">
                  {formatEventTime(event.time)}
                </span>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="fb-fine fb-events-footer">{copy.footer}</p>
      </div>
    </section>
  );
}
