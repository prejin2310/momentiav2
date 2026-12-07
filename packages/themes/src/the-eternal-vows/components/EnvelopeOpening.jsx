import { Button } from "@repo/ui/components";
import { ArrowRight } from "lucide-react";
import { BotanicalArt } from "../../components/BotanicalArt.jsx";

export function EnvelopeOpening({ content, settings, opening, onOpen }) {
  const { envelope, couple, wedding } = content;
  return (
    <section
      className="ev-envelope-screen"
      data-opening={opening}
      aria-labelledby="envelope-heading"
    >
      <div className="ev-envelope-topline">
        <span>{envelope.footer}</span>
        <span>{wedding.dateLabel}</span>
      </div>
      <div className="ev-envelope-intro">
        <p className="ev-eyebrow">{envelope.eyebrow}</p>
        <h1 id="envelope-heading">{envelope.title}</h1>
      </div>
      <div className="ev-envelope-scene">
        {settings.decorations.botanicals && (
          <BotanicalArt
            variant="flower"
            className="ev-envelope-sprig"
            asset={settings.decorations.floralAsset}
          />
        )}
        <div className="ev-envelope-object" aria-hidden="true">
          <div className="ev-envelope-back" />
          <div className="ev-envelope-letter">
            <span>{envelope.subtitle}</span>
            <strong>
              {couple.firstName}
              <i>{couple.conjunction}</i>
              {couple.secondName}
            </strong>
            <small>{wedding.dateLabel}</small>
          </div>
          <div className="ev-envelope-front" />
          <div className="ev-envelope-flap" />
        </div>
        <Button
          className="ev-wax-seal"
          onClick={onOpen}
          disabled={opening}
          aria-label={envelope.action}
        >
          {settings.decorations.sealAsset ? (
            <img src={settings.decorations.sealAsset} alt="" />
          ) : (
            <span>{couple.monogram}</span>
          )}
        </Button>
        <p className="ev-envelope-dedication">{envelope.dedication}</p>
      </div>
      <div className="ev-envelope-action">
        <Button
          className="ev-button ev-button-outline"
          onClick={onOpen}
          disabled={opening}
        >
          {opening ? envelope.opening : envelope.action}
          <ArrowRight size={17} aria-hidden="true" />
        </Button>
        <p className="ev-fine">{envelope.hint}</p>
        <span className="ev-sr-only" role="status">
          {opening ? envelope.opening : ""}
        </span>
      </div>
    </section>
  );
}
