"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { Modal } from "@repo/ui/components";
import { studioConfig } from "@repo/config";
import { formatEventTime } from "../../content.js";
import { useGallerySelection } from "../../hooks/useGallerySelection.js";
import { assets } from "../assets.js";

function Heading({ copy, movement }) {
  const heading = (
    <header className="bv-heading">
      <p className="bv-eyebrow">{copy.eyebrow}</p>
      <h2>{copy.title}</h2>
    </header>
  );
  return movement ? <Reveal movement={movement}>{heading}</Reveal> : heading;
}
function Directions({ url, children }) {
  let href;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:") href = parsed.href;
  } catch {
    /* Optional location not yet set. */
  }
  return href ? (
    <a
      className="bv-button"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ) : null;
}
function Reveal({ children, movement, className = "" }) {
  const ref = useRef(null);
  const travel = useMotionValue(0);
  useEffect(() => {
    const node = ref.current;
    if (!node || !movement.active) {
      travel.set(0);
      return;
    }
    const view = node.ownerDocument.defaultView;
    let frame = null;
    const measure = () => {
      frame = null;
      const rect = node.getBoundingClientRect();
      // Remove our own translation from the measured position so the motion
      // cannot feed back into itself as the guest scrolls.
      const top = rect.top - travel.get();
      const progress = Math.max(
        0,
        Math.min(
          1,
          (view.innerHeight - top) / (view.innerHeight + rect.height),
        ),
      );
      travel.set((0.5 - progress) * 96);
    };
    const schedule = () => {
      if (frame === null) frame = view.requestAnimationFrame(measure);
    };
    measure();
    view.addEventListener("scroll", schedule, { passive: true });
    node.ownerDocument.addEventListener("scroll", schedule, {
      passive: true,
      capture: true,
    });
    node.addEventListener("touchmove", schedule, { passive: true });
    view.addEventListener("resize", schedule);
    view.visualViewport?.addEventListener("resize", schedule);
    return () => {
      view.removeEventListener("scroll", schedule);
      node.ownerDocument.removeEventListener("scroll", schedule, true);
      node.removeEventListener("touchmove", schedule);
      view.removeEventListener("resize", schedule);
      view.visualViewport?.removeEventListener("resize", schedule);
      if (frame !== null) view.cancelAnimationFrame(frame);
    };
  }, [movement.active, travel]);
  return (
    <motion.div ref={ref} className={className} style={{ y: travel }}>
      {children}
    </motion.div>
  );
}

export function VillaLetter({ copy, people, date, time, venue, movement }) {
  return (
    <section
      id="bv-invitation"
      className="bv-section bv-letter-section"
      tabIndex={-1}
    >
      <Reveal movement={movement} className="bv-invitation-content">
        <article>
          <p className="bv-eyebrow">{copy.eyebrow}</p>
          {copy.blessing && <p className="bv-blessing">{copy.blessing}</p>}
          <p>{copy.families}</p>
          <h2 className="bv-names">
            {people[0].name}
            <span>&amp;</span>
            {people[1].name}
          </h2>
          <h3>{copy.title}</h3>
          <p>{copy.message}</p>
          <div className="bv-letter-date">
            <strong>{date}</strong>
            <span>{time}</span>
            <span>{venue.name}</span>
          </div>
          <p className="bv-script">{copy.closing}</p>
        </article>
      </Reveal>
    </section>
  );
}

export function VillaPortraits({ copy, people, images, movement, branch }) {
  return (
    <section id="bv-portraits" className="bv-section bv-portraits">
      <Heading copy={copy} movement={movement} />
      <div className="bv-portrait-grid">
        {people.map((person) => (
          <Reveal key={person.id} movement={movement} className="bv-person">
            {images[person.id]?.src && (
              <div className="bv-portrait-frame">
                <img
                  className="bv-portrait"
                  src={images[person.id].src}
                  alt={images[person.id].alt || person.name}
                  style={{ objectPosition: images[person.id].position }}
                  loading="lazy"
                />
                <img
                  className="bv-portrait-arch"
                  src={assets.arch}
                  alt=""
                  loading="lazy"
                />
                <img
                  className="bv-portrait-flower"
                  src={branch}
                  alt=""
                  loading="lazy"
                />
              </div>
            )}
            <h3>{person.fullName}</h3>
            {person.parents && (
              <p>
                <span className="bv-eyebrow">{copy.parentsLabel}</span>
                <br />
                {person.parents}
              </p>
            )}
            {person.family && <p>{person.family}</p>}
            {person.quote && (
              <blockquote className="bv-script">{person.quote}</blockquote>
            )}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function VillaStory({ copy, movement }) {
  return (
    <section id="bv-story" className="bv-section bv-story">
      <Reveal movement={movement} className="bv-paper">
        <Heading copy={copy} />
        <p>{copy.description}</p>
      </Reveal>
      <img
        src={assets.foliage}
        className="bv-story-vine"
        loading="lazy"
        alt=""
      />
    </section>
  );
}

export function VillaEvents({ copy, locale, movement, branch }) {
  const art = {
    flowers: branch,
    "pink-flowers": assets["pink-branch"],
    lantern: assets.lantern,
    garden: assets.garden,
  };
  return (
    <section id="bv-events" className="bv-section bv-events">
      <Heading copy={copy} movement={movement} />
      <div className="bv-event-list">
        {copy.items
          .filter((event) => !event.hidden)
          .map((event, index) => (
            <Reveal
              key={event.id || index}
              movement={movement}
              className="bv-event"
            >
              <span className="bv-event-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {art[event.artwork] && (
                <img
                  className="bv-event-art"
                  src={art[event.artwork]}
                  alt=""
                  loading="lazy"
                />
              )}
              <div>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                <p className="bv-event-date">
                  <time dateTime={event.date}>
                    {event.date
                      ? new Intl.DateTimeFormat(locale, {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          timeZone: "UTC",
                        }).format(new Date(`${event.date}T12:00:00Z`))
                      : ""}
                  </time>
                  {event.date && " · "}
                  {formatEventTime(event.time, locale)}
                </p>
                <strong>{event.venue}</strong>
                <p>{event.address}</p>
                <Directions url={event.mapsUrl}>{copy.mapLabel}</Directions>
              </div>
            </Reveal>
          ))}
      </div>
    </section>
  );
}

export function VillaGallery({ copy, images, movement }) {
  const { selected, select, clear } = useGallerySelection(images);
  const tilt = useTransform(movement.progress, [0, 1], [-3, 3]);
  if (!images.length) return null;
  return (
    <section id="bv-gallery" className="bv-section bv-gallery">
      <Heading copy={copy} movement={movement} />
      <div className="bv-gallery-grid">
        {images.slice(0, 4).map((photo, index) => (
          <motion.figure
            key={photo.id ?? photo.src ?? index}
            style={{ rotateY: movement.active ? tilt : 0 }}
          >
            <button
              type="button"
              className="bv-photo-button"
              onClick={() => select(photo)}
              aria-label={`${copy.view}: ${photo.caption || photo.alt || index + 1}`}
            >
              <img
                src={photo.src}
                alt={photo.alt || ""}
                loading="lazy"
                style={{ objectPosition: photo.position }}
              />
              <img
                className="bv-photo-border"
                src={assets.frame}
                loading="lazy"
                alt=""
              />
            </button>
            {photo.caption && <figcaption>{photo.caption}</figcaption>}
          </motion.figure>
        ))}
      </div>
      <Modal
        open={Boolean(selected)}
        onClose={clear}
        title={selected?.caption || selected?.alt || copy.title}
        closeLabel={copy.close}
        className="bv-photo-dialog"
      >
        <img src={selected?.src || undefined} alt={selected?.alt || ""} />
      </Modal>
    </section>
  );
}

function Countdown({ copy, wedding }) {
  const [now, setNow] = useState(null);
  const ref = useRef();
  useEffect(() => {
    const view = ref.current.ownerDocument.defaultView;
    const update = () => setNow(Date.now());
    update();
    const timer = view.setInterval(update, 1000);
    return () => view.clearInterval(timer);
  }, [wedding.dateTime]);
  const seconds =
    now === null
      ? null
      : Math.max(0, Math.floor((Date.parse(wedding.dateTime) - now) / 1000));
  const parts = {
    days: Math.floor((seconds || 0) / 86400),
    hours: Math.floor((seconds || 0) / 3600) % 24,
    minutes: Math.floor((seconds || 0) / 60) % 60,
    seconds: (seconds || 0) % 60,
  };
  return (
    <div ref={ref} className="bv-countdown">
      <h3>{copy.title}</h3>
      {seconds === 0 ? (
        <p>{copy.complete}</p>
      ) : (
        <div className="bv-countdown-grid" role="timer" aria-live="off">
          {Object.entries(parts).map(([key, value]) => (
            <div key={key}>
              <strong>
                {seconds === null ? "—" : String(value).padStart(2, "0")}
              </strong>
              <span>{copy.labels[key]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function VillaVenue({ copy, countdown, wedding, date, time, movement }) {
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(copy.email)
    ? copy.email
    : null;
  const phone = /^\+?[\d\s()-]{6,40}$/.test(copy.phone) ? copy.phone : null;
  return (
    <section id="bv-venue" className="bv-section bv-venue">
      <Reveal movement={movement} className="bv-paper">
        <Heading copy={copy} />
        <Countdown copy={countdown} wedding={wedding} />
        <p className="bv-event-date">
          {date}
          <br />
          {time} · {wedding.timeZone}
        </p>
        <h3>{copy.name}</h3>
        <address>{copy.address}</address>
        <Directions url={copy.mapsUrl}>{copy.directions}</Directions>
        {(email || phone) && (
          <div className="bv-contact">
            <p>{copy.contactLabel}</p>
            {email && <a href={`mailto:${email}`}>{email}</a>}
            {phone && (
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
            )}
          </div>
        )}
      </Reveal>
    </section>
  );
}

export function VillaClosing({
  copy,
  names,
  onCelebrate,
  celebrating,
  settings,
  movement,
}) {
  return (
    <section id="bv-closing" className="bv-section bv-closing">
      <img
        className="bv-closing-sky"
        src={assets.sunset}
        alt=""
        loading="lazy"
      />
      {settings.decorations.lights && (
        <img
          className="bv-fairy-lights"
          src={assets.lights}
          alt=""
          loading="lazy"
        />
      )}
      <Reveal movement={movement} className="bv-closing-copy">
        <Heading copy={copy} />
        <p>{copy.message}</p>
        <p className="bv-script bv-signature">{names}</p>
        <button
          type="button"
          className="bv-button"
          disabled={celebrating}
          onClick={onCelebrate}
        >
          {copy.celebrate}
        </button>
        <p className="bv-love-status" role="status">
          {celebrating ? copy.celebrating : ""}
        </p>
        <a
          className="bv-brand"
          href={studioConfig.webHome}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.brand}
        </a>
      </Reveal>
    </section>
  );
}
