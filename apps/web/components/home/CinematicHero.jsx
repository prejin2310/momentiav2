"use client";

import { homeContent } from "@repo/content";
import { Header } from "./Header.jsx";
import { PeacockVideo } from "./PeacockVideo.jsx";
import { HeroBackgroundTypography } from "./HeroBackgroundTypography.jsx";
import { HeroContent } from "./HeroContent.jsx";
import { HeroActions } from "./HeroActions.jsx";
import { FeaturedTemplateCard } from "./FeaturedTemplateCard.jsx";
import { HeroReplayControl } from "./HeroReplayControl.jsx";
import { usePeacockIntro } from "./use-peacock-intro.js";

export function CinematicHero({ templates }) {
  const { rootRef, videoRef, status, replay, toggle, reveal } = usePeacockIntro();
  const copy = homeContent.cinematic;
  return (
    <section ref={rootRef} id="top" className="cinematic-hero" aria-labelledby="hero-heading" onFocusCapture={reveal}>
      <div className="cinema-scenery" aria-hidden="true">
        <PeacockVideo videoRef={videoRef} />
        <HeroBackgroundTypography />
        <div className="cinema-legibility" />
      </div>
      <Header cinematic />
      <div className="page-container cinema-layout">
        <HeroContent />
        <div className="cinema-right">
          <div className="cinema-controls">
            <HeroActions />
            <HeroReplayControl blocked={status.blocked} playing={status.playing} paused={status.paused}
              disabled={status.reduced} onReplay={replay} onToggle={toggle} />
          </div>
          <aside className="cinema-featured" aria-label={copy.collection}>
            {templates.map((template, index) => (
              <div className="cinema-featured-card cinema-reveal" key={template.id} style={{ "--reveal-order": 4 + index }}>
                <FeaturedTemplateCard template={template} index={index} />
              </div>
            ))}
          </aside>
        </div>
      </div>
      <div className="cinema-theme-transition" aria-hidden="true" />
    </section>
  );
}
