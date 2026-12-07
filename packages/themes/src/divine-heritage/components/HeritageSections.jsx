"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { assets, eventArtwork } from "../assets.js";
import { formatEventTime } from "../../content.js";
import { Art } from "./SceneLayers.jsx";

export function HeritageReveal({ children, movement, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const node = ref.current;
    const view = node.ownerDocument.defaultView;
    if (!movement.active || !view.IntersectionObserver) {
      setVisible(true);
      return;
    }
    if (node.getBoundingClientRect().top > view.innerHeight) setVisible(false);
    const observer = new view.IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [movement.active]);
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 16 }}
      transition={movement.active ? movement.enter : { duration: 0 }}
    >
      {children}
    </motion.div>
  );
}
export function Letter({ copy, people, date, settings, movement }) {
  return (
    <section
      id="invitation"
      className="dh-letter"
      aria-labelledby="dh-letter-title"
    >
      <div className="dh-letter-frame" aria-hidden="true">
        <div className="dh-letter-crown">
          <Art src={assets.arch} className="dh-letter-arch" />
        </div>
        <div className="dh-arch-pillar dh-arch-left">
          <Art src={assets.arch} />
        </div>
        <div className="dh-arch-pillar dh-arch-right">
          <Art src={assets.arch} />
        </div>
      </div>
      <HeritageReveal movement={movement} className="dh-letter-content">
        <p className="dh-eyebrow">{copy.eyebrow}</p>
        {settings.decorations.religiousSymbol && copy.symbol && (
          <p className="dh-religious-symbol">{copy.symbol}</p>
        )}
        {settings.decorations.blessing && copy.blessing && (
          <p className="dh-blessing">{copy.blessing}</p>
        )}
        <h2 id="dh-letter-title" className="dh-script">
          {copy.title}
        </h2>
        <p className="dh-letter-message">{copy.message}</p>
        {people.map((person, index) => (
          <div className="dh-family" key={person.id}>
            {index > 0 && <p className="dh-and">&</p>}
            <h3>{person.fullName}</h3>
            <p className="dh-eyebrow">{copy.parentsLabel}</p>
            <p>{person.parents}</p>
            <p className="dh-family-detail">{person.family}</p>
          </div>
        ))}
        <p className="dh-letter-date">{date}</p>
        <p className="dh-letter-closing">{copy.closing}</p>
        <details className="dh-letter-more">
          <summary>{copy.familyDetailsLabel}</summary>
          {people.map((person) => (
            <p key={person.id}>{person.family}</p>
          ))}
          <p>{copy.closing}</p>
        </details>
      </HeritageReveal>
    </section>
  );
}

function mapURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      [
        "maps.google.com",
        "www.google.com",
        "google.com",
        "maps.app.goo.gl",
        "goo.gl",
      ].includes(url.hostname)
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export function Events({ copy, locale, movement }) {
  return (
    <section id="events" className="dh-events">
      <header className="dh-section-heading">
        <p className="dh-eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
      </header>
      {copy.items
        .filter((event) => !event.hidden)
        .map((event, index) => {
          const map = mapURL(event.mapsUrl);
          return (
            <HeritageReveal
              key={event.id}
              movement={movement}
              className="dh-event"
            >
              <div className="dh-event-art">
                <Art src={eventArtwork[event.artwork] ?? eventArtwork.custom} />
                <span className="dh-event-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="dh-event-copy">
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                <dl>
                  <div>
                    <dt>{copy.dateLabel}</dt>
                    <dd>
                      {event.date
                        ? new Intl.DateTimeFormat(locale, {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            timeZone: "UTC",
                          }).format(new Date(`${event.date}T12:00:00Z`))
                        : ""}
                    </dd>
                  </div>
                  <div>
                    <dt>{copy.timeLabel}</dt>
                    <dd>{formatEventTime(event.time, locale)}</dd>
                  </div>
                  <div>
                    <dt>{copy.venueLabel}</dt>
                    <dd>{event.venue}</dd>
                  </div>
                </dl>
                {map && (
                  <a
                    className="dh-button"
                    href={map}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {copy.mapLabel}
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </HeritageReveal>
          );
        })}
    </section>
  );
}

function FramedPhoto({ image, movement, label }) {
  if (!image?.src) return null;
  return (
    <HeritageReveal movement={movement} className="dh-framed-photo">
      <img
        className="dh-photo"
        src={image.src}
        alt={image.alt || label || ""}
        style={{ objectPosition: image.position }}
        width="600"
        height="800"
        loading="lazy"
        decoding="async"
      />
      <Art src={assets.frame} className="dh-photo-frame" />
    </HeritageReveal>
  );
}
export function Story({ copy, movement, settings }) {
  return (
    <section id="story" className="dh-story">
      {settings.decorations.embroidery && (
        <Art src={assets.pattern} className="dh-story-pattern" />
      )}
      <HeritageReveal movement={movement}>
        <p className="dh-eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
        <p className="dh-story-text">{copy.description}</p>
      </HeritageReveal>
      <Art src={assets.silhouette} className="dh-temple-silhouette" />
    </section>
  );
}
export function Portraits({ copy, images, people, movement }) {
  return (
    <section id="portraits" className="dh-portraits">
      <header className="dh-section-heading">
        <h2>{copy.title}</h2>
      </header>
      <div className="dh-portrait-pair">
        {people.map((person) => (
          <div key={person.id}>
            <FramedPhoto
              image={images[person.id]}
              movement={movement}
              label={person.name}
            />
            <h3>{person.name}</h3>
            <p className="dh-eyebrow">
              {person.id === "bride" ? copy.brideLabel : copy.groomLabel}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Gallery({ copy, images, movement }) {
  return (
    <section id="gallery" className="dh-gallery">
      <header className="dh-section-heading">
        <p className="dh-eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
      </header>
      <div className="dh-gallery-grid">
        {images.slice(0, 4).map((image, index) => (
          <FramedPhoto
            key={image.src || index}
            image={image}
            movement={movement}
          />
        ))}
      </div>
    </section>
  );
}

export function Countdown({
  copy,
  wedding,
  allowPetals,
  onCelebrate,
  celebrating,
}) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const view = document.defaultView;
    const update = () => setNow(Date.now());
    update();
    const timer = view.setInterval(update, 1000);
    return () => view.clearInterval(timer);
  }, [wedding.dateTime]);
  const remaining =
    now === null ? null : Math.max(0, Date.parse(wedding.dateTime) - now);
  const seconds = Math.floor((remaining ?? 0) / 1000);
  const parts = {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
  return (
    <section id="countdown" className="dh-countdown">
      <p className="dh-eyebrow">{copy.eyebrow}</p>
      <h2>{copy.title}</h2>
      <div className="dh-countdown-grid" role="timer" aria-live="off">
        {Object.entries(parts).map(([key, value]) => (
          <div key={key}>
            <strong>
              {remaining === null ? "—" : String(value).padStart(2, "0")}
            </strong>
            <span>{copy.labels[key]}</span>
          </div>
        ))}
      </div>
      {remaining === 0 && <p>{copy.complete}</p>}
      <button
        className="dh-button"
        type="button"
        disabled={celebrating}
        onClick={onCelebrate}
      >
        {celebrating ? copy.celebrating : copy.celebrate}
      </button>
      <p className="dh-celebrate-status" role="status">
        {celebrating && !allowPetals ? copy.reduced : ""}
      </p>
    </section>
  );
}
