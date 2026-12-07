import { Button } from "@repo/ui/components";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import {
  BotanicalArt,
  BotanicalDivider,
} from "../../components/BotanicalArt.jsx";
import { InvitationPhoto } from "../../components/InvitationSection.jsx";

export function WeddingHero({ content, settings, headingRef }) {
  const { couple, hero, wedding } = content;
  const destination = settings.sections.invitation
    ? "invitation"
    : settings.sections.events
      ? "events"
      : settings.sections.rsvp
        ? "rsvp"
        : null;
  return (
    <section
      className="ev-hero"
      id="hero"
      data-enter
      aria-labelledby="couple-names"
    >
      <div className="ev-hero-paper">
        {settings.decorations.botanicals && (
          <BotanicalArt
            variant="flower"
            className="ev-hero-botanical"
            asset={settings.decorations.floralAsset}
          />
        )}
        <div className="ev-hero-copy">
          <p className="ev-eyebrow">{hero.eyebrow}</p>
          <h1 id="couple-names" tabIndex={-1} ref={headingRef}>
            <span>{couple.firstName}</span>
            <i>{couple.conjunction}</i>
            <span>{couple.secondName}</span>
          </h1>
          <p className="ev-hero-announcement">{hero.announcement}</p>
          <BotanicalDivider />
          <p className="ev-hero-date">
            <span>{wedding.dayLabel}</span>
            <strong>{wedding.dateLabel}</strong>
            <span>{wedding.locationLabel}</span>
          </p>
          {destination && (
            <Button
              className="ev-button ev-button-outline"
              href={`#${destination}`}
            >
              {hero.action}
              <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
        <span className="ev-hero-margin">{hero.invitationLine}</span>
      </div>
      <div className="ev-hero-photo">
        <InvitationPhoto image={hero.image} eager />
      </div>
      {destination && (
        <a href={`#${destination}`} className="ev-scroll-cue">
          <ArrowDown size={16} aria-hidden="true" />
          <span>{hero.scrollLabel}</span>
        </a>
      )}
    </section>
  );
}
