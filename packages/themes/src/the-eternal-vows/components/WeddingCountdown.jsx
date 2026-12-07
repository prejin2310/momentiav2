"use client";

import { useEffect, useState } from "react";
import { BotanicalDivider } from "../../components/BotanicalArt.jsx";
import { InvitationSection } from "../../components/InvitationSection.jsx";

function remaining(dateTime) {
  const difference = new Date(dateTime).getTime() - Date.now();
  if (!Number.isFinite(difference)) return null;
  const seconds = Math.max(0, Math.floor(difference / 1000));
  return [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
}

export function WeddingCountdown({ copy, dateTime }) {
  const [values, setValues] = useState(null);
  useEffect(() => {
    const update = () => setValues(remaining(dateTime));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [dateTime]);
  const completed = values?.every((value) => value === 0);
  return (
    <InvitationSection
      id="countdown"
      className="ev-countdown"
      aria-labelledby="countdown-title"
    >
      <div className="ev-countdown-intro">
        <p className="ev-eyebrow">{copy.eyebrow}</p>
        <h2 id="countdown-title">{completed ? copy.complete : copy.title}</h2>
        <BotanicalDivider />
      </div>
      <dl className="ev-countdown-digits" aria-label={copy.waiting}>
        {copy.labels.map((label, index) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {values ? String(values[index] ?? 0).padStart(2, "0") : "—"}
            </dd>
          </div>
        ))}
      </dl>
    </InvitationSection>
  );
}
