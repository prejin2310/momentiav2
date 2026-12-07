"use client";

import { useEffect, useState } from "react";
import { RoyalHeading } from "./PalaceLayers.jsx";

/** Formats a single canonical instant in the wedding's own time zone. */
export function formatWeddingDate(
  wedding,
  locale,
  options = { day: "numeric", month: "long", year: "numeric" },
) {
  if (!Number.isFinite(new Date(wedding.dateTime).getTime())) return null;
  try {
    return new Intl.DateTimeFormat(locale, {
      ...options,
      timeZone: wedding.timeZone,
    }).format(new Date(wedding.dateTime));
  } catch {
    return null;
  }
}

export function WeddingDay({ copy, wedding, locale }) {
  const [remaining, setRemaining] = useState(null);
  useEffect(() => {
    const update = () => {
      const difference = new Date(wedding.dateTime).getTime() - Date.now();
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
  }, [wedding.dateTime]);
  const date = formatWeddingDate(wedding, locale);
  return (
    <section id="wedding-day" className="rk-section rk-day">
      <div className="rk-wrap rk-reading">
        <RoyalHeading copy={copy} />
        <div className="rk-date-inscription" data-reveal>
          {date ? (
            <>
              <p className="rk-date-weekday">
                {formatWeddingDate(wedding, locale, { weekday: "long" })}
              </p>
              <time dateTime={wedding.dateTime}>{date}</time>
              <span className="rk-ornament" aria-hidden="true">
                ✦
              </span>
              <h3>{copy.muhurtham}</h3>
              <p className="rk-muhurtham">{copy.timeRange}</p>
              <p className="rk-fine">{copy.timeZoneLabel}</p>
            </>
          ) : (
            <p>{copy.invalidDate}</p>
          )}
        </div>
        {date && (
          <div className="rk-countdown">
            <h3>
              {remaining?.every((value) => value === 0)
                ? copy.countdownComplete
                : copy.countdownTitle}
            </h3>
            <dl aria-label={copy.countdownTitle}>
              {copy.countdownLabels.map((label, index) => (
                <div key={`${label}-${index}`}>
                  <dt>{label}</dt>
                  <dd>
                    {remaining
                      ? new Intl.NumberFormat(locale, {
                          minimumIntegerDigits: 2,
                          useGrouping: false,
                        }).format(remaining[index] ?? 0)
                      : "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
