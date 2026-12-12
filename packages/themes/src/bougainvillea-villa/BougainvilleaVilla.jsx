"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { OrderedSections } from "@repo/ui/components";
import { mergeTemplateData } from "../merge-template-data.js";
import { resolveTemplateContent } from "../content.js";
import { getSectionOrder } from "../section-order.js";
import { InvitationAudio } from "../components/InvitationAudio.jsx";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { palettes } from "./palettes.js";
import { assets } from "./assets.js";
import { useVillaMotion } from "./useVillaMotion.js";
import { VillaBackdrop } from "./components/VillaBackdrop.jsx";
import {
  VillaLetter,
  VillaPortraits,
  VillaStory,
  VillaEvents,
  VillaGallery,
  VillaVenue,
  VillaClosing,
} from "./components/VillaSections.jsx";

/** Content updates preserve the mounted scene, entrance progress and soundtrack. */
export function BougainvilleaVilla({
  content: overrides,
  settings: settingOverrides,
  demo = false,
}) {
  const content = useMemo(
    () => resolveTemplateContent(defaultContent, overrides),
    [overrides],
  );
  const settings = useMemo(
    () => mergeTemplateData(config, settingOverrides),
    [settingOverrides],
  );
  const root = useRef(null);
  const timer = useRef(null);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState(
    settings.sections.opening ? "closed" : "open",
  );
  const [celebrating, setCelebrating] = useState(false);
  const [demoPalette, setDemoPalette] = useState(null);
  const intro = useMotionValue(settings.sections.opening ? 0 : 1);
  const movement = useVillaMotion(root, settings.motion.enabled, paused);
  const openingTravel = useTransform(movement.progress, [0, 0.16], [0, -110]);
  const paletteId = demoPalette ?? settings.paletteId;
  const palette = mergeTemplateData(
    palettes[paletteId] ?? palettes[config.paletteId],
    settings.paletteOverrides,
  );
  const people = (
    settings.nameOrder === "groom-first"
      ? ["groom", "bride"]
      : ["bride", "groom"]
  ).map((id) => ({ ...content.couple[id], id }));
  const names = people.map((person) => person.name).join(" & ");
  const initials = people
    .map((person) => person.initial || person.name.slice(0, 1))
    .join(" & ");
  const instant = new Date(content.wedding.dateTime);
  const date = new Intl.DateTimeFormat(settings.locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: content.wedding.timeZone,
  }).format(instant);
  const time = new Intl.DateTimeFormat(settings.locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: content.wedding.timeZone,
  }).format(instant);
  const readInvitation = useCallback(() => {
    const node = root.current?.querySelector("#bv-main");
    node?.scrollIntoView({ behavior: "instant", block: "start" });
    node?.focus({ preventScroll: true });
  }, []);
  const finish = useCallback(
    (navigate = true) => {
      intro.set(1);
      setPhase("open");
      if (navigate) readInvitation();
    },
    [intro, readInvitation],
  );
  useEffect(() => {
    if (!settings.sections.opening) finish(false);
  }, [settings.sections.opening, finish]);
  useEffect(() => {
    setDemoPalette(null);
  }, [settings.paletteId]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (phase !== "opening") return;
    if (movement.reduced || !settings.motion.enabled) {
      finish();
      return;
    }
    const view = root.current.ownerDocument.defaultView;
    let frame;
    let finishTimer;
    const startedAt = view.performance.now() - intro.get() * 5000;
    const tick = (now) => {
      intro.set(Math.min(1, (now - startedAt) / 5000));
      if (intro.get() >= 1) finishTimer = view.setTimeout(finish, 700);
      else frame = view.requestAnimationFrame(tick);
    };
    frame = view.requestAnimationFrame(tick);
    return () => {
      view.cancelAnimationFrame(frame);
      view.clearTimeout(finishTimer);
    };
  }, [phase, movement.reduced, settings.motion.enabled, intro, finish]);
  function open() {
    setPhase("opening");
  }
  function replay() {
    intro.set(0);
    setPhase("closed");
    root.current.scrollIntoView({ behavior: "instant" });
    root.current.querySelector(".bv-open")?.focus({ preventScroll: true });
  }
  function celebrate() {
    if (celebrating) return;
    setCelebrating(true);
    timer.current = setTimeout(() => setCelebrating(false), 4800);
  }
  const textMovement = {
    ...movement,
    active: movement.active && settings.motion.textReveals,
  };
  const sections = {
    invitation: (
      <VillaLetter
        copy={content.invitation}
        people={people}
        date={date}
        time={time}
        venue={content.venue}
        movement={textMovement}
      />
    ),
    portraits: (
      <VillaPortraits
        copy={content.portraits}
        people={people}
        images={content.images}
        movement={textMovement}
        branch={assets[palette.branch]}
      />
    ),
    story: <VillaStory copy={content.story} movement={textMovement} />,
    events: (
      <VillaEvents
        copy={content.events}
        locale={settings.locale}
        movement={textMovement}
        branch={assets[palette.branch]}
      />
    ),
    gallery: (
      <VillaGallery
        copy={content.gallery}
        images={content.images.gallery}
        movement={movement}
      />
    ),
    venue: (
      <VillaVenue
        copy={content.venue}
        countdown={content.countdown}
        wedding={content.wedding}
        date={date}
        time={time}
        movement={textMovement}
      />
    ),
    closing: (
      <VillaClosing
        copy={content.closing}
        names={names}
        onCelebrate={celebrate}
        celebrating={celebrating}
        settings={settings}
        movement={textMovement}
      />
    ),
  };
  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={root}
        className="bv"
        data-phase={phase}
        data-motion={movement.active ? "on" : "off"}
        data-palette={paletteId}
        style={{
          ...Object.fromEntries(
            ["background", "ink", "accent", "foliage", "stone", "flower"].map(
              (key) => [`--bv-${key}`, palette[key]],
            ),
          ),
          "--bv-display": settings.fonts.display,
          "--bv-script": settings.fonts.script,
          "--bv-body": settings.fonts.body,
        }}
      >
        <a
          className="bv-skip"
          href="#bv-main"
          onClick={(event) => {
            event.preventDefault();
            finish();
          }}
        >
          {content.controls.skip}
        </a>
        <VillaBackdrop
          movement={movement}
          intro={intro}
          palette={palette}
          settings={settings}
        />
        {settings.sections.opening && (
          <section className="bv-opening" aria-label={content.opening.title}>
            {settings.decorations.flowers &&
              paletteId === "pink-bougainvillea" && (
                <img
                  className="bv-hanging-flowers"
                  src={assets.hanging}
                  alt=""
                />
              )}
            {movement.active &&
              settings.motion.petals &&
              phase === "closed" && (
                <div className="bv-entrance-petals" aria-hidden="true">
                  {Array.from({ length: 8 }, (_, index) => (
                    <motion.img
                      key={index}
                      src={assets.petal}
                      alt=""
                      initial={{ x: `${index * 13}vw`, y: "-8vh", opacity: 0 }}
                      animate={{
                        x: `${index * 13 - 8}vw`,
                        y: "105vh",
                        rotate: 180 + index * 20,
                        opacity: [0, 0.7, 0],
                      }}
                      transition={{
                        duration: 9 + index,
                        delay: index * 0.6,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  ))}
                </div>
              )}
            <motion.div
              className="bv-opening-copy"
              style={{ y: movement.active ? openingTravel : 0 }}
            >
              <p className="bv-eyebrow">{content.opening.eyebrow}</p>
              <p className="bv-monogram">{initials}</p>
              <h1>{names}</h1>
              <p className="bv-script">{content.opening.title}</p>
              <p>{date}</p>
              <button
                type="button"
                className="bv-button bv-open"
                disabled={phase === "opening"}
                onClick={phase === "open" ? readInvitation : open}
              >
                {phase === "opening"
                  ? content.opening.entering
                  : content.opening.open}
              </button>
              <button
                type="button"
                className="bv-link"
                onClick={() => finish()}
              >
                {content.opening.skip}
              </button>
            </motion.div>
            <p className="bv-scroll-note">{content.opening.scroll}</p>
          </section>
        )}
        <main id="bv-main" tabIndex={-1}>
          {!settings.sections.opening && (
            <h1 className="bv-sr-only">{names}</h1>
          )}
          <OrderedSections
            order={getSectionOrder(settings, config.sectionOrder)}
            sections={Object.fromEntries(
              Object.entries(sections).filter(
                ([id]) => settings.sections[id] !== false,
              ),
            )}
          />
        </main>
        <aside className="bv-controls" aria-label={content.controls.label}>
          {demo && (
            <label>
              <span className="bv-sr-only">{content.controls.palette}</span>
              <select
                value={paletteId}
                onChange={(event) => setDemoPalette(event.target.value)}
              >
                {Object.values(palettes).map((value) => (
                  <option key={value.id} value={value.id}>
                    {value.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {settings.sections.music && <InvitationAudio copy={content.music} />}
          {settings.motion.enabled && !movement.reduced && (
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? content.controls.resume : content.controls.pause}
            </button>
          )}
          {settings.sections.opening && (
            <button type="button" onClick={replay}>
              {content.opening.replay}
            </button>
          )}
        </aside>
        {celebrating && movement.active && settings.motion.petals && (
          <div className="bv-petal-shower" aria-hidden="true">
            {Array.from({ length: 28 }, (_, i) => (
              <motion.img
                key={i}
                src={assets.petal}
                alt=""
                initial={{
                  x: `${(i * 37) % 104}vw`,
                  y: "-12vh",
                  rotateX: 0,
                  rotateZ: i * 17,
                  scale: 0.5 + (i % 4) * 0.2,
                }}
                animate={{
                  x: `${((i * 37) % 104) - 10}vw`,
                  y: "110vh",
                  rotateX: 260,
                  rotateZ: i * 17 + 220,
                }}
                transition={{
                  duration: 3.4 + (i % 3) * 0.2,
                  delay: (i % 7) * 0.12,
                  ease: "linear",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
