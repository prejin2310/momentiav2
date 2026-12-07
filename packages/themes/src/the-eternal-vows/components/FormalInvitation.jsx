import {
  BotanicalArt,
  BotanicalDivider,
} from "../../components/BotanicalArt.jsx";
import { InvitationSection } from "../../components/InvitationSection.jsx";

export function FormalInvitation({ content, decorations }) {
  const { invitation: copy, couple, wedding } = content;
  return (
    <InvitationSection
      id="invitation"
      className="ev-formal"
      aria-labelledby="formal-title"
    >
      {decorations.botanicals && (
        <>
          <BotanicalArt
            variant="flower"
            className="ev-formal-flower ev-flower-left"
            asset={decorations.floralAsset}
          />
          <BotanicalArt
            variant="flower"
            className="ev-formal-flower ev-flower-right"
            asset={decorations.floralAsset}
          />
        </>
      )}
      <div className="ev-formal-border">
        <p className="ev-eyebrow">{copy.eyebrow}</p>
        <h2 id="formal-title">{copy.title}</h2>
        <BotanicalDivider />
        <p>{copy.introduction}</p>
        <div className="ev-families">
          {copy.families.map((family) => (
            <div key={family.id ?? family.names}>
              <h3>{family.names}</h3>
              <span className="ev-fine">{family.relation}</span>
            </div>
          ))}
        </div>
        <p>{copy.request}</p>
        <p className="ev-formal-names">
          {couple.firstFullName}
          <i>{couple.conjunction}</i>
          {couple.secondFullName}
        </p>
        <p className="ev-formal-date">
          {wedding.dayLabel}, {wedding.dateLabel}
          <br />
          {wedding.timeLabel}
        </p>
        <p className="ev-formal-venue">{copy.venueLine}</p>
        <p className="ev-formal-closing">{copy.closing}</p>
      </div>
    </InvitationSection>
  );
}
