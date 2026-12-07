"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { OrderedSections } from "@repo/ui/components";
import { getContentStructure } from "../content-structure.js";
import { getSectionOrder } from "../section-order.js";
import { resolveTemplateContent } from "../content.js";
import { mergeTemplateData } from "../merge-template-data.js";
import { InvitationAudio } from "../components/InvitationAudio.jsx";
import { RasterDecoration } from "../components/RasterDecoration.jsx";
import { config, getRoyalVariables } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { getPalette } from "./palettes.js";
import { useRoyalMotion } from "./useRoyalMotion.js";
import {
  PalaceOpening,
  PalaceIntroduction,
} from "./components/PalaceOpening.jsx";
import { Petals } from "./components/PalaceLayers.jsx";
import {
  CouplePortraits,
  FamilyInvitation,
} from "./components/FamilyInvitation.jsx";
import { WeddingDay, formatWeddingDate } from "./components/WeddingDay.jsx";
import {
  WeddingVenue,
  EventSchedule,
  WeddingClosing,
} from "./components/CelebrationDetails.jsx";
import { RoyalGallery } from "./components/RoyalGallery.jsx";
import { DemoOptions } from "./components/DemoOptions.jsx";

/**
 * Independent invitation identity. Content and settings follow the template-engine contract.
 * @param {{content?: object, settings?: object, demo?: boolean}} props
 * settings.locale: en-IN | ml-IN; nameOrder: bride-first | groom-first.
 * Local demo controls never persist or mutate the supplied model.
 */
export function RoyalKerala({
  content: contentOverrides,
  settings: settingOverrides,
  demo = false,
}) {
  const content = useMemo(
    () => resolveTemplateContent(defaultContent, contentOverrides),
    [contentOverrides],
  );
  const settings = useMemo(
    () => mergeTemplateData(config, settingOverrides),
    [settingOverrides],
  );
  const [preview, setPreview] = useState({});
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef(null),
    controls = useRef(null),
    timer = useRef(null);
  const locale = preview.locale ?? settings.locale;
  const language = locale.startsWith("ml") ? "ml" : "en";
  const copy = content.translations[language];
  const paletteId = preview.paletteId ?? settings.paletteId;
  const palette = useMemo(
    () => mergeTemplateData(getPalette(paletteId), settings.paletteOverrides),
    [paletteId, settings.paletteOverrides],
  );
  const order = preview.nameOrder ?? settings.nameOrder;
  const people = (
    order === "groom-first" ? ["groom", "bride"] : ["bride", "groom"]
  ).map((id) => ({ ...copy.couple[id], id }));
  const sections = settings.sections;
  const visible = opened || !sections.opening;
  const motion = useRoyalMotion(
    root,
    settings.motion,
    paused,
    JSON.stringify([
      visible,
      language,
      getContentStructure(content),
      settings.sectionOrder,
      settings.sections,
    ]),
  );
  const nextSection = getSectionOrder(settings, config.sectionOrder).find(
    (id) => id !== "introduction",
  );
  const nextId = nextSection === "date" ? "wedding-day" : nextSection;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const element = root.current;
    const dock = controls.current;
    const view = element.ownerDocument.defaultView;
    const measure = () => {
      element.style.setProperty(
        "--rk-controls-height",
        `${Math.ceil(dock.getBoundingClientRect().height) + 16}px`,
      );
    };
    measure();
    const observer = view.ResizeObserver
      ? new view.ResizeObserver(measure)
      : null;
    observer?.observe(dock);
    view.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      view.removeEventListener("resize", measure);
      element.style.removeProperty("--rk-controls-height");
    };
  }, []);
  useEffect(() => {
    if (!visible) return;
    const element = root.current;
    const view = element.ownerDocument.defaultView;
    view.scrollTo({ top: 0, behavior: "instant" });
    const frame = view.requestAnimationFrame(() =>
      element.querySelector("main")?.focus({ preventScroll: true }),
    );
    return () => view.cancelAnimationFrame(frame);
  }, [visible]);
  useEffect(() => {
    const html = root.current.ownerDocument.documentElement;
    const previous = html.lang;
    html.lang = locale;
    return () => {
      html.lang = previous;
    };
  }, [locale]);

  function openDoors() {
    if (opening) return;
    setOpening(true);
    timer.current = setTimeout(
      () => {
        setOpened(true);
        setOpening(false);
      },
      motion.active && settings.motion.doors ? motion.enter.duration * 1000 : 0,
    );
  }
  function replay() {
    clearTimeout(timer.current);
    setOpened(false);
    setOpening(false);
    const view = root.current.ownerDocument.defaultView;
    view.scrollTo({ top: 0, behavior: "instant" });
    view.requestAnimationFrame(() =>
      root.current
        .querySelector(".rk-open-button")
        ?.focus({ preventScroll: true }),
    );
  }
  const choose = (key) => (value) =>
    setPreview((previous) => ({ ...previous, [key]: value }));

  return (
    <div
      className="rk"
      lang={locale}
      ref={root}
      style={getRoyalVariables(settings, palette)}
      data-motion={motion.active ? "on" : "off"}
      data-lamps={settings.motion.lamps}
      data-flames={settings.motion.flames}
      data-gallery-motion={settings.motion.gallery}
      data-demo={demo}
      data-language={language}
      data-palette={paletteId}
    >
      {settings.decorations.palace && (
        <RasterDecoration
          src={palette.assets.palace}
          className="rk-palace-background"
          eager
        />
      )}
      {settings.decorations.petals && settings.motion.petals && (
        <Petals src={palette.assets.petal} count={settings.motion.petalCount} />
      )}
      {!visible ? (
        <PalaceOpening
          copy={copy}
          people={people}
          settings={settings}
          assets={palette.assets}
          opening={opening}
          onOpen={openDoors}
        />
      ) : (
        <>
          <a href="#royal-invitation" className="rk-skip">
            {copy.labels.skip}
          </a>
          <nav className="rk-nav" aria-label={copy.navigation.label}>
            {[
              ["invitation", "invitation"],
              ["date", "day"],
              ["venue", "venue"],
              ["gallery", "gallery"],
            ]
              .filter(([section]) => sections[section])
              .map(([section, label]) => (
                <a
                  key={section}
                  href={`#${section === "date" ? "wedding-day" : section}`}
                >
                  {copy.navigation[label]}
                </a>
              ))}
          </nav>
          <main
            id="royal-invitation"
            tabIndex={-1}
            aria-label={copy.labels.main}
          >
            {!sections.introduction && (
              <h1 className="rk-sr-only">
                {people
                  .map((person) => person.fullName)
                  .join(` ${copy.couple.conjunction} `)}
              </h1>
            )}
            <OrderedSections
              order={getSectionOrder(settings, config.sectionOrder)}
              sections={{
                introduction: (
                  <PalaceIntroduction
                    copy={copy}
                    people={people}
                    settings={settings}
                    assets={palette.assets}
                    date={formatWeddingDate(content.wedding, locale)}
                    nextSection={nextId}
                  />
                ),
                portraits: (
                  <CouplePortraits
                    copy={copy}
                    people={people}
                    images={content.images}
                  />
                ),
                invitation: (
                  <FamilyInvitation
                    copy={copy}
                    people={people}
                    assets={palette.assets}
                    decorations={settings.decorations}
                  />
                ),
                date: (
                  <WeddingDay
                    copy={copy.date}
                    wedding={content.wedding}
                    locale={locale}
                  />
                ),
                venue: (
                  <WeddingVenue
                    copy={copy.venue}
                    image={content.images.venue}
                    assets={palette.assets}
                    decorations={settings.decorations}
                  />
                ),
                events: <EventSchedule copy={copy.events} locale={locale} />,
                gallery: (
                  <RoyalGallery
                    copy={copy.gallery}
                    images={content.images.gallery}
                  />
                ),
                closing: (
                  <WeddingClosing
                    copy={copy}
                    people={people}
                    assets={palette.assets}
                    decorations={settings.decorations}
                    replay={replay}
                    showReplay={sections.opening}
                    introductionVisible={sections.introduction}
                  />
                ),
              }}
            />
          </main>
        </>
      )}
      <div className="rk-controls" ref={controls}>
        <div className="rk-utility">
          {sections.music && content.music.src && (
            <InvitationAudio
              copy={{ ...copy.music, ...content.music }}
              className="rk-audio"
            />
          )}
          {settings.motion.enabled && (
            <button
              type="button"
              className="rk-motion-button"
              aria-pressed={paused}
              onClick={() => setPaused(!paused)}
            >
              {paused ? copy.labels.resume : copy.labels.pause}
            </button>
          )}
        </div>
        {demo && (
          <DemoOptions
            copy={copy.demo}
            paletteId={paletteId}
            onPalette={choose("paletteId")}
            locale={locale}
            onLocale={choose("locale")}
            order={order}
            onOrder={choose("nameOrder")}
          />
        )}
      </div>
    </div>
  );
}
