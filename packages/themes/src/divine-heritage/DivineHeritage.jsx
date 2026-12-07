"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { OrderedSections } from "@repo/ui/components";
import { studioConfig } from "@repo/config";
import { mergeTemplateData } from "../merge-template-data.js";
import { resolveTemplateContent } from "../content.js";
import { getSectionOrder } from "../section-order.js";
import { InvitationAudio } from "../components/InvitationAudio.jsx";
import { config, getHeritageVariables } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { getPalette, palettes } from "./palettes.js";
import { assets } from "./assets.js";
import { useHeritageMotion } from "./useHeritageMotion.js";
import {
  TempleOpening,
  GrandScene,
  ClosingScene,
} from "./components/SceneLayers.jsx";
import {
  Letter,
  Events,
  Story,
  Portraits,
  Gallery,
  Countdown,
} from "./components/HeritageSections.jsx";

/** A single isolated renderer for demos, local Studio previews and future publication. */
export function DivineHeritage({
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
  const controls = useRef(null);
  const showerTimer = useRef(null);
  const [paused, setPaused] = useState(false);
  const [demoPalette, setDemoPalette] = useState(null);
  const [celebrating, setCelebrating] = useState(false);
  const movement = useHeritageMotion(root, settings.motion.enabled, paused);
  const textMotion = {
    ...movement,
    active: movement.active && settings.motion.textReveals,
  };
  const photoMotion = {
    ...movement,
    active: movement.active && settings.motion.photos,
  };
  const paletteId = demoPalette ?? settings.paletteId;
  const palette = mergeTemplateData(
    getPalette(paletteId),
    settings.paletteOverrides,
  );
  const people = (
    settings.nameOrder === "groom-first"
      ? ["groom", "bride"]
      : ["bride", "groom"]
  ).map((id) => ({ ...content.couple[id], id }));
  const date = new Intl.DateTimeFormat(settings.locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: content.wedding.timeZone,
  }).format(new Date(content.wedding.dateTime));
  const petals = movement.active && settings.motion.petals;
  useEffect(() => () => clearTimeout(showerTimer.current), []);
  useEffect(() => {
    const node = root.current;
    const view = node.ownerDocument.defaultView;
    const measure = () =>
      node.style.setProperty(
        "--dh-controls-height",
        `${controls.current.getBoundingClientRect().height}px`,
      );
    measure();
    const observer = view.ResizeObserver
      ? new view.ResizeObserver(measure)
      : null;
    observer?.observe(controls.current);
    view.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      view.removeEventListener("resize", measure);
    };
  }, []);
  useEffect(() => {
    setDemoPalette(null);
  }, [settings.paletteId]);
  function celebrate() {
    if (celebrating) return;
    setCelebrating(true);
    showerTimer.current = setTimeout(
      () => setCelebrating(false),
      petals ? 4200 : 1800,
    );
  }
  const sections = {
    introduction: (
      <TempleOpening
        people={people}
        copy={content}
        date={date}
        settings={settings}
        movement={movement}
      />
    ),
    invitation: (
      <Letter
        people={people}
        copy={content.invitation}
        date={date}
        settings={settings}
        movement={textMotion}
      />
    ),
    events: (
      <Events
        copy={content.events}
        locale={settings.locale}
        movement={textMotion}
      />
    ),
    ceremony: (
      <GrandScene
        copy={content.ceremony}
        settings={settings}
        movement={movement}
      />
    ),
    story: (
      <Story copy={content.story} settings={settings} movement={textMotion} />
    ),
    portraits: (
      <Portraits
        copy={content.portraits}
        images={content.images}
        people={people}
        movement={photoMotion}
      />
    ),
    gallery: content.images.gallery.length ? (
      <Gallery
        copy={content.gallery}
        images={content.images.gallery}
        movement={photoMotion}
      />
    ) : null,
    countdown: (
      <Countdown
        copy={content.countdown}
        wedding={content.wedding}
        allowPetals={petals}
        onCelebrate={celebrate}
        celebrating={celebrating}
      />
    ),
    closing: (
      <ClosingScene
        copy={content.closing}
        people={people}
        date={date}
        settings={settings}
        homeHref={studioConfig.webHome}
      />
    ),
  };
  return (
    <div
      ref={root}
      className="dh"
      style={{
        ...getHeritageVariables(settings, palette),
        "--dh-name-size": `${Math.min(13, 150 / Math.max(...people.map((person) => person.name.length), 1))}vw`,
        "--dh-name-desktop-size": `${Math.min(8, 135 / (people.reduce((total, person) => total + person.name.length, 0) + 4))}vw`,
      }}
      data-motion={movement.active ? "on" : "off"}
      data-reduced={
        movement.reducedMotion || !settings.motion.enabled ? "true" : "false"
      }
      data-clouds={settings.motion.clouds}
      data-palette={paletteId}
    >
      <a
        className="dh-skip"
        href={settings.sections.invitation ? "#invitation" : "#dh-main"}
      >
        {content.introduction.skip}
      </a>
      <main id="dh-main" tabIndex={-1}>
        {!settings.sections.introduction && (
          <h1 className="dh-sr-only">
            {people.map((person) => person.name).join(" & ")}
          </h1>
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
      <aside
        ref={controls}
        className="dh-controls"
        aria-label={content.controls.label}
      >
        {demo && (
          <label>
            <span className="dh-sr-only">{content.controls.palette}</span>
            <select
              value={paletteId}
              onChange={(event) => setDemoPalette(event.target.value)}
            >
              {Object.values(palettes).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {settings.sections.music && content.music.src && (
          <InvitationAudio copy={content.music} className="dh-audio" />
        )}
        {settings.motion.enabled && (
          <button
            type="button"
            className="dh-motion-toggle"
            aria-label={
              paused ? content.controls.resume : content.controls.pause
            }
            title={paused ? content.controls.resume : content.controls.pause}
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? (
              <Play size={16} aria-hidden="true" />
            ) : (
              <Pause size={16} aria-hidden="true" />
            )}
            <span>
              {paused ? content.controls.resume : content.controls.pause}
            </span>
          </button>
        )}
      </aside>
      {celebrating && petals && (
        <div className="dh-petal-shower" aria-hidden="true">
          {Array.from({ length: 22 }, (_, index) => (
            <motion.img
              key={index}
              src={assets.petal}
              alt=""
              initial={{
                x: `${(index * 37) % 105}vw`,
                y: "-12vh",
                rotate: index * 31,
                opacity: 0,
              }}
              animate={{
                x: `${((index * 37) % 105) - 8}vw`,
                y: "110vh",
                rotate: index * 31 + 240,
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 3.2,
                delay: (index % 7) * 0.1,
                ease: "linear",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
