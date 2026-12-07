"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Button, OrderedSections } from "@repo/ui/components";
import { getMotionConfig } from "@repo/ui/animations";
import { config, getTemplateVariables } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { getSectionOrder } from "../section-order.js";
import { resolveTemplateContent, orderEternalVowsContent } from "../content.js";
import { mergeTemplateData } from "../merge-template-data.js";
import { EnvelopeOpening } from "./components/EnvelopeOpening.jsx";
import { WeddingHero } from "./components/WeddingHero.jsx";
import { WeddingCountdown } from "./components/WeddingCountdown.jsx";
import { FormalInvitation } from "./components/FormalInvitation.jsx";
import { LoveStory } from "./components/LoveStory.jsx";
import { EventSchedule } from "./components/EventSchedule.jsx";
import { WeddingVenue } from "./components/WeddingVenue.jsx";
import { PhotoGallery } from "./components/PhotoGallery.jsx";
import { RsvpForm } from "./components/RsvpForm.jsx";
import { MusicControl } from "./components/MusicControl.jsx";
import { WeddingClosing } from "./components/WeddingClosing.jsx";

/**
 * @param {{ content?: object, settings?: object, demo?: boolean, preview?: boolean,
 * onRsvp?: (response: object) => Promise<void> }} props
 * Partial props merge with defaults. Template content contains no application logic.
 */
export function EternalVows({
  content: overrides,
  settings: settingOverrides,
  demo = true,
  preview = demo,
  onRsvp,
}) {
  const content = useMemo(
    () =>
      orderEternalVowsContent(
        resolveTemplateContent(defaultContent, overrides),
        settingOverrides?.nameOrder ?? config.nameOrder,
      ),
    [overrides, settingOverrides?.nameOrder],
  );
  const settings = useMemo(
    () => mergeTemplateData(config, settingOverrides),
    [settingOverrides],
  );
  const [opened, setOpened] = useState(!settings.sections.envelope);
  const [opening, setOpening] = useState(false);
  const [motionSettings, setMotionSettings] = useState({
    reducedMotion: true,
    standard: { duration: 0 },
    enter: { duration: 0 },
  });
  const root = useRef(null);
  const heading = useRef(null);
  const timer = useRef(null);
  const sections = settings.sections;

  useEffect(() => {
    const view = root.current.ownerDocument.defaultView;
    const media = view.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const next = getMotionConfig(root.current);
      const reducedMotion = next.reducedMotion || !settings.motion.enabled;
      setMotionSettings({
        ...next,
        reducedMotion,
        ...(reducedMotion
          ? { standard: { duration: 0 }, enter: { duration: 0 } }
          : {}),
      });
    };
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [settings.motion]);

  useEffect(() => {
    if (!opened) return;
    const view = root.current.ownerDocument.defaultView;
    view.scrollTo({ top: 0, behavior: "instant" });
    const frame = view.requestAnimationFrame(() =>
      (heading.current ?? root.current.querySelector("main"))?.focus(),
    );
    return () => view.cancelAnimationFrame(frame);
  }, [opened]);

  function openEnvelope() {
    if (opening) return;
    setOpening(true);
    const duration = motionSettings.reducedMotion
      ? 0
      : motionSettings.enter.duration * 1350;
    timer.current = setTimeout(() => {
      setOpened(true);
      setOpening(false);
    }, duration);
  }

  function replayEnvelope() {
    setOpened(false);
    setOpening(false);
    const view = root.current.ownerDocument.defaultView;
    view.scrollTo({ top: 0, behavior: "instant" });
    view.requestAnimationFrame(() =>
      root.current.querySelector(".ev-wax-seal")?.focus(),
    );
  }

  return (
    <MotionConfig reducedMotion="user" transition={motionSettings.standard}>
      <div
        ref={root}
        className="ev"
        style={getTemplateVariables(settings)}
        data-motion={
          settings.motion.enabled && !motionSettings.reducedMotion
            ? "on"
            : "off"
        }
        data-borders={settings.decorations.borders}
        data-template={config.id}
      >
        {settings.decorations.paperTexture &&
          settings.decorations.paperTextureAsset && (
            <img
              className="ev-texture"
              src={settings.decorations.paperTextureAsset}
              alt=""
              aria-hidden="true"
            />
          )}
        {!opened && sections.envelope && (
          <EnvelopeOpening
            content={content}
            settings={settings}
            opening={opening}
            onOpen={openEnvelope}
          />
        )}
        <div className="ev-main" data-open={opened || !sections.envelope}>
          <a className="ev-skip" href="#invitation-content">
            {content.labels.skip}
          </a>
          <nav className="ev-nav" aria-label={content.navigation.label}>
            <span className="ev-nav-brand">{content.couple.monogram}</span>
            <div className="ev-nav-links">
              {content.navigation.items
                .filter((item) => sections[item.section])
                .map((item) => (
                  <a href={`#${item.section}`} key={item.section}>
                    {item.label}
                  </a>
                ))}
              {sections.rsvp && (
                <Button className="ev-button ev-button-outline" href="#rsvp">
                  {content.navigation.action}
                </Button>
              )}
            </div>
          </nav>
          <main
            id="invitation-content"
            tabIndex={-1}
            aria-label={content.labels.main}
          >
            <OrderedSections
              order={getSectionOrder(settings, config.sectionOrder)}
              sections={{
                hero: (
                  <WeddingHero
                    content={content}
                    settings={settings}
                    headingRef={heading}
                  />
                ),
                countdown: (
                  <WeddingCountdown
                    copy={content.countdown}
                    dateTime={content.wedding.dateTime}
                  />
                ),
                invitation: (
                  <FormalInvitation
                    content={content}
                    decorations={settings.decorations}
                  />
                ),
                story: (
                  <LoveStory
                    copy={content.story}
                    reducedMotion={motionSettings.reducedMotion}
                  />
                ),
                events: (
                  <EventSchedule
                    content={content}
                    decorations={settings.decorations}
                  />
                ),
                venue: <WeddingVenue copy={content.venue} />,
                gallery: <PhotoGallery copy={content.gallery} />,
                rsvp: (
                  <RsvpForm
                    copy={content.rsvp}
                    demo={preview}
                    onRsvp={onRsvp}
                  />
                ),
                closing: (
                  <WeddingClosing
                    content={content}
                    decorations={settings.decorations}
                    onReplay={replayEnvelope}
                    canReplay={sections.envelope}
                  />
                ),
              }}
            />
            {!sections.closing && sections.envelope && (
              <div className="ev-replay-footer">
                <Button
                  className="ev-button ev-button-outline"
                  onClick={replayEnvelope}
                >
                  {content.closing.replay}
                </Button>
              </div>
            )}
          </main>
        </div>
        {(opened || !sections.envelope) &&
          sections.music &&
          content.music.src && <MusicControl copy={content.music} />}
      </div>
    </MotionConfig>
  );
}
