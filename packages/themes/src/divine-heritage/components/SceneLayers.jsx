"use client";
import { useRef } from "react";
import { motion, useTransform } from "framer-motion";
import { assets } from "../assets.js";
import { useSceneProgress } from "../useHeritageMotion.js";

export function Art({ src, className = "", eager = false, style }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={className}
      width="1024"
      height="1536"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : undefined}
      style={style}
    />
  );
}

export function TempleOpening({ people, copy, date, movement, settings }) {
  const ref = useRef(null);
  const progress = useSceneProgress(
    ref,
    movement.active && settings.motion.parallax,
    movement.reducedMotion ||
      !settings.motion.enabled ||
      !settings.motion.parallax,
  );
  const templeY = useTransform(progress, [0, 1], ["12%", "-8%"]);
  const scale = useTransform(progress, [0, 1], [0.92, 1.12]);
  const leavesY = useTransform(progress, [0, 1], ["4%", "22%"]);
  return (
    <section
      ref={ref}
      id="introduction"
      className="dh-opening"
      aria-labelledby="dh-names"
    >
      <div className="dh-opening-sticky">
        <Art src={assets.sky} className="dh-sky" eager />
        {settings.decorations.clouds && (
          <Art src={assets.clouds} className="dh-clouds" />
        )}
        <div className="dh-opening-shade" aria-hidden="true" />
        <div className="dh-opening-copy" data-enter>
          <p className="dh-eyebrow">{copy.introduction.eyebrow}</p>
          <h1 id="dh-names">
            <span>{people[0].name}</span>
            <em>{copy.couple.conjunction}</em>
            <span>{people[1].name}</span>
          </h1>
          <p className="dh-opening-date">{date}</p>
          <p className="dh-eyebrow">{copy.introduction.announcement}</p>
        </div>
        <motion.div className="dh-gopuram" style={{ y: templeY, scale }}>
          <Art src={assets.temple} eager />
        </motion.div>
        {settings.decorations.greenery && (
          <motion.div className="dh-greenery" style={{ y: leavesY }}>
            <Art src={assets.greenery} />
          </motion.div>
        )}
        {settings.sections.invitation && (
          <a className="dh-scroll" href="#invitation">
            {copy.introduction.scroll}
            <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </section>
  );
}
export function GrandScene({ copy, movement, settings }) {
  const ref = useRef(null);
  const progress = useSceneProgress(
    ref,
    movement.active && settings.motion.parallax,
    movement.reducedMotion ||
      !settings.motion.enabled ||
      !settings.motion.parallax,
  );
  const templeY = useTransform(progress, [0, 1], ["6%", "-7%"]);
  const frontY = useTransform(progress, [0, 1], ["2%", "12%"]);
  const coupleY = useTransform(progress, [0, 1], ["4%", "-3%"]);
  return (
    <section
      ref={ref}
      id="ceremony"
      className="dh-grand-scene"
      aria-labelledby="dh-grand-title"
    >
      <div className="dh-grand-sticky">
        <div className="dh-grand-copy">
          <p className="dh-eyebrow">{copy.eyebrow}</p>
          <h2 id="dh-grand-title">{copy.title}</h2>
          <p>{copy.description}</p>
        </div>
        <motion.div className="dh-grand-temple" style={{ y: templeY }}>
          <Art src={assets.temple} />
        </motion.div>
        <div className="dh-mandapam">
          <Art src={assets.mandapam} />
        </div>
        <motion.div className="dh-wedding-couple" style={{ y: coupleY }}>
          <Art src={assets.couple} />
        </motion.div>
        {settings.decorations.bananaLeaves && (
          <motion.div className="dh-banana" style={{ y: frontY }}>
            <Art src={assets.banana} />
          </motion.div>
        )}
        {settings.decorations.lamps && (
          <div className="dh-lamps">
            <Art src={assets.lamps} />
          </div>
        )}
        {settings.decorations.lotus && (
          <motion.div className="dh-lotus" style={{ y: frontY }}>
            <Art src={assets.lotus} />
          </motion.div>
        )}
      </div>
    </section>
  );
}
export function ClosingScene({ copy, people, date, settings, homeHref }) {
  return (
    <section id="closing" className="dh-closing">
      <div className="dh-closing-art" aria-hidden="true">
        <Art src={assets.mountains} className="dh-mountains" />
        <Art src={assets.temple} className="dh-closing-temple" />
        <Art src={assets["mountains-front"]} className="dh-mountains-front" />
      </div>
      {settings.decorations.embroidery && (
        <Art src={assets.pattern} className="dh-closing-pattern" />
      )}
      <div className="dh-closing-copy">
        <p className="dh-eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
        <p className="dh-signature">
          {people.map((person) => person.name).join(" & ")}
        </p>
        <p>{date}</p>
        <p>{copy.message}</p>
        {copy.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(copy.email) && (
          <a href={`mailto:${copy.email}`}>{copy.contactLabel}</a>
        )}
        {copy.phone && /^\+?[\d ()-]{6,30}$/.test(copy.phone) && (
          <a href={`tel:${copy.phone.replace(/[^+\d]/g, "")}`}>{copy.phone}</a>
        )}
        <a
          className="dh-brand"
          href={homeHref}
          target="_top"
          aria-label={copy.homeLabel}
        >
          {copy.brand}
        </a>
      </div>
    </section>
  );
}
