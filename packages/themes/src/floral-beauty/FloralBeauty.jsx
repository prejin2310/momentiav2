"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { OrderedSections } from "@repo/ui/components";
import { getContentStructure } from "../content-structure.js";
import { getSectionOrder } from "../section-order.js";
import { resolveTemplateContent } from "../content.js";
import { mergeTemplateData } from "../merge-template-data.js";
import { InvitationAudio } from "../components/InvitationAudio.jsx";
import { config, getFloralVariables } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { getPalette } from "./palettes.js";
import { useLetterMotion } from "./useLetterMotion.js";
import { OpeningLetter } from "./components/OpeningLetter.jsx";
import { CoupleIntroduction } from "./components/CoupleIntroduction.jsx";
import { FormalWeddingLetter } from "./components/FormalWeddingLetter.jsx";
import { WeddingDay } from "./components/WeddingDay.jsx";
import { WeddingVenue, WeddingEvents } from "./components/VenueAndEvents.jsx";
import { WeddingGallery } from "./components/WeddingGallery.jsx";
import { ClosingLetter } from "./components/ClosingLetter.jsx";
import { FlowerPetals } from "./components/DecoratedSheet.jsx";
import { PaletteSwitcher } from "./components/PaletteSwitcher.jsx";

/**
 * @param {{ content?: object, settings?: object, demo?: boolean }} props
 * settings.nameOrder: 'bride-first' | 'groom-first'. All preset changes are local.
 */
export function FloralBeauty({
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
  const [chosenPalette, setChosenPalette] = useState(null);
  const [chosenOrder, setChosenOrder] = useState(null);
  const [opened, setOpened] = useState(!settings.sections.opening);
  const [opening, setOpening] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef(null),
    heading = useRef(null),
    timer = useRef(null);
  const paletteId = chosenPalette ?? settings.paletteId;
  const nameOrder = chosenOrder ?? settings.nameOrder;
  const palette = useMemo(
    () => mergeTemplateData(getPalette(paletteId), settings.paletteOverrides),
    [paletteId, settings.paletteOverrides],
  );
  const people =
    nameOrder === "groom-first"
      ? [content.couple.groom, content.couple.bride]
      : [content.couple.bride, content.couple.groom];
  const visible = opened || !settings.sections.opening;
  const motion = useLetterMotion(
    root,
    settings.motion,
    paused,
    visible,
    JSON.stringify([
      getContentStructure(content),
      settings.sectionOrder,
      settings.sections,
    ]),
  );
  const sections = settings.sections;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!visible) return;
    const view = root.current.ownerDocument.defaultView;
    view.scrollTo({ top: 0, behavior: "instant" });
    const frame = view.requestAnimationFrame(() =>
      (heading.current ?? root.current.querySelector("main"))?.focus(),
    );
    return () => view.cancelAnimationFrame(frame);
  }, [visible]);

  function openLetter() {
    if (opening) return;
    setOpening(true);
    timer.current = setTimeout(
      () => {
        setOpened(true);
        setOpening(false);
      },
      motion.active ? motion.enter.duration * 1000 : 0,
    );
  }
  function replay() {
    clearTimeout(timer.current);
    setOpening(false);
    setOpened(false);
    const view = root.current.ownerDocument.defaultView;
    view.scrollTo({ top: 0, behavior: "instant" });
    view.requestAnimationFrame(() =>
      root.current.querySelector(".fb-opening .fb-button")?.focus(),
    );
  }

  return (
    <MotionConfig
      reducedMotion="user"
      transition={motion.active ? motion.standard : { duration: 0 }}
    >
      <div
        ref={root}
        className="fb"
        style={getFloralVariables(settings, palette)}
        data-palette={paletteId}
        data-motion={motion.active ? "on" : "off"}
        data-flowers={settings.motion.flowers}
        data-garlands={settings.motion.garlands}
        data-borders={settings.decorations.borders}
        data-demo={demo}
      >
        {settings.decorations.paper && (
          <div className="fb-paper" aria-hidden="true" />
        )}
        {settings.decorations.petals && settings.motion.petals && (
          <FlowerPetals
            src={palette.assets.petal}
            count={settings.motion.petalCount}
          />
        )}
        {!visible ? (
          <OpeningLetter
            content={content}
            people={people}
            palette={palette}
            settings={settings}
            opening={opening}
            onOpen={openLetter}
          />
        ) : (
          <>
            <a href="#wedding-letter" className="fb-skip">
              {content.labels.skip}
            </a>
            <nav className="fb-nav" aria-label={content.navigation.label}>
              <span>{content.navigation.monogram}</span>
              <div>
                {sections.invitation && (
                  <a href="#invitation">{content.navigation.invitation}</a>
                )}
                {sections.date && (
                  <a href="#wedding-day">{content.navigation.day}</a>
                )}
                {sections.venue && (
                  <a href="#venue">{content.navigation.venue}</a>
                )}
              </div>
            </nav>
            <main
              id="wedding-letter"
              tabIndex={-1}
              aria-label={content.labels.main}
            >
              {!sections.introduction && (
                <h1 className="fb-sr-only">
                  {people
                    .map((person) => person.name)
                    .join(` ${content.couple.conjunction} `)}
                </h1>
              )}
              <OrderedSections
                order={getSectionOrder(settings, config.sectionOrder)}
                sections={{
                  introduction: (
                    <CoupleIntroduction
                      content={content}
                      people={people}
                      palette={palette}
                      headingRef={heading}
                    />
                  ),
                  invitation: (
                    <FormalWeddingLetter
                      content={content}
                      people={people}
                      palette={palette}
                      settings={settings}
                    />
                  ),
                  date: (
                    <WeddingDay
                      content={content}
                      palette={palette}
                      decorations={settings.decorations}
                    />
                  ),
                  venue: (
                    <WeddingVenue
                      copy={content.venue}
                      palette={palette}
                      decorations={settings.decorations}
                    />
                  ),
                  events: (
                    <WeddingEvents copy={content.events} palette={palette} />
                  ),
                  gallery: <WeddingGallery copy={content.gallery} />,
                  closing: (
                    <ClosingLetter
                      content={content}
                      people={people}
                      palette={palette}
                      settings={settings}
                      onReplay={replay}
                    />
                  ),
                }}
              />
            </main>
          </>
        )}
        {demo ? (
          <PaletteSwitcher
            copy={content.demo}
            paletteId={paletteId}
            nameOrder={nameOrder}
            onPaletteChange={setChosenPalette}
            onOrderChange={setChosenOrder}
            paused={paused}
            onToggleMotion={() => setPaused((value) => !value)}
          />
        ) : (
          <button
            type="button"
            className="fb-motion-button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? content.demo.resumeMotion : content.demo.pauseMotion}
          </button>
        )}
        {visible && sections.music && content.music.src && (
          <InvitationAudio copy={content.music} className="fb-audio" />
        )}
      </div>
    </MotionConfig>
  );
}
