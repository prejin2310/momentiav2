"use client";

import { useEffect, useState } from "react";
import { LetterHeading, WeddingDateBlock } from "./LetterTypography.jsx";
import { DecorativeBorder } from "./DecoratedSheet.jsx";
import { RasterDecoration } from "../../components/RasterDecoration.jsx";

export function WeddingDay({ content, palette, decorations }) {
  const [remaining, setRemaining] = useState(null);
  useEffect(() => {
    const update = () => {
      const difference =
        new Date(content.wedding.dateTime).getTime() - Date.now();
      if (!Number.isFinite(difference)) {
        setRemaining(null);
        return;
      }
      const seconds = Math.max(0, Math.floor(difference / 1000));
      setRemaining([
        Math.floor(seconds / 86400),
        Math.floor(seconds / 3600) % 24,
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ]);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [content.wedding.dateTime]);
  const copy = content.date;
  return (
    <section id="wedding-day" className="fb-section fb-wedding-day">
      <div className="fb-wrap">
        <LetterHeading eyebrow={copy.eyebrow} title={copy.title} />
        <div className="fb-date-paper" data-reveal>
          <WeddingDateBlock wedding={content.wedding} />
          <DecorativeBorder assets={palette.assets} />
          <p className="fb-muhurtham-label">{copy.muhurtham}</p>
          <p className="fb-muhurtham-time">{copy.muhurthamTime}</p>
          <p className="fb-fine">{copy.timeZoneLabel}</p>
          {decorations.garlands && (
            <RasterDecoration
              src={palette.assets.garland}
              className="fb-date-garland"
            />
          )}
        </div>
        <div className="fb-countdown">
          <h3>
            {remaining?.every((value) => value === 0)
              ? copy.countdownComplete
              : copy.countdownTitle}
          </h3>
          <dl aria-label={copy.countdownWaiting}>
            {copy.countdownLabels.map((label, index) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {remaining
                    ? String(remaining[index] ?? 0).padStart(2, "0")
                    : "—"}
                </dd>
              </div>
            ))}
          </dl>
          <p className="fb-description">{copy.note}</p>
        </div>
      </div>
    </section>
  );
}
