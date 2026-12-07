import { Button } from "@repo/ui/components";
import { ArrowUpRight, MapPin } from "lucide-react";
import { BotanicalDivider } from "../../components/BotanicalArt.jsx";
import {
  InvitationSection,
  InvitationPhoto,
} from "../../components/InvitationSection.jsx";

export function WeddingVenue({ copy }) {
  return (
    <InvitationSection id="venue" className="ev-venue">
      <div className="ev-venue-layout">
        <div className="ev-venue-photo">
          <InvitationPhoto image={copy.image} />
        </div>
        <div className="ev-venue-copy">
          <p className="ev-eyebrow">{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
          <BotanicalDivider />
          <h3>{copy.name}</h3>
          <p className="ev-venue-address">
            <MapPin size={15} aria-hidden="true" />
            <span>
              {copy.address}
              <br />
              {copy.region}
            </span>
          </p>
          <p>{copy.description}</p>
          <p className="ev-fine">{copy.note}</p>
          {copy.directionsUrl && (
            <Button
              href={copy.directionsUrl}
              className="ev-button ev-button-outline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.directionLabel}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </InvitationSection>
  );
}
