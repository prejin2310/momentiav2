"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Flower2, Sparkle, Check, BookOpen } from "lucide-react";
import { homeContent } from "@repo/content";
import { RotatingText } from "@repo/ui/animations";
import { Button, PaperSticker, TapePhoto } from "@repo/ui/components";
import { InvitationArtwork } from "./InvitationArtwork.jsx";
import { useHome } from "./HomeProvider.jsx";

export function HeroSection() {
  const [textPaused, setTextPaused] = useState(false);
  const { hero, labels, scrapbook, designs } = homeContent;
  const [descriptionStart, descriptionEnd] = hero.description.split(
    hero.descriptionHighlight,
  );
  const { setPreview } = useHome();
  return (
    <section
      className="hero-section notebook-hero"
      id="top"
      data-enter
      aria-labelledby="hero-heading"
    >
      <div className="page-container notebook-hero-content">
        <div className="notebook-intro">
          <RotatingText
            phrases={scrapbook.introPhrases}
            paused={textPaused}
            showControl={false}
            pauseLabel={scrapbook.pauseIntro}
            playLabel={scrapbook.playIntro}
          />
        </div>
        <div className="notebook-title-wrap">
          <PaperSticker
            tone="mint"
            className="title-sticker title-sticker-left"
          >
            {scrapbook.leftSticker}
          </PaperSticker>
          <PaperSticker
            tone="yellow"
            className="title-sticker title-sticker-right"
          >
            {scrapbook.rightSticker}
          </PaperSticker>
          <div className="notebook-title-box">
            <h1 id="hero-heading" aria-label={scrapbook.titleLabel}>
              <RotatingText
                variant="headline"
                phrases={scrapbook.titlePhrases}
                paused={textPaused}
                onPausedChange={setTextPaused}
                pauseLabel={scrapbook.pauseTitle}
                playLabel={scrapbook.playTitle}
              />
            </h1>
            <span className="selection-corner corner-tl" aria-hidden="true" />
            <span className="selection-corner corner-tr" aria-hidden="true" />
            <span className="selection-corner corner-bl" aria-hidden="true" />
            <span className="selection-corner corner-br" aria-hidden="true" />
          </div>
          <div className="title-annotation annotation-left">
            <PaperSticker tone="yellow">{hero.qualities[0]}</PaperSticker>
            <svg viewBox="0 0 60 45" fill="none" aria-hidden="true">
              <path
                d="M4 39Q29 32 49 8M37 10L50 6L48 20"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
          </div>
          <div className="title-annotation annotation-right">
            <svg viewBox="0 0 60 45" fill="none" aria-hidden="true">
              <path
                d="M56 39Q31 32 11 8M23 10L10 6L12 20"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
            <PaperSticker tone="mint">{hero.qualities[2]}</PaperSticker>
          </div>
        </div>
        <div className="notebook-polaroids">
          <TapePhoto
            note={scrapbook.photoNotes[0]}
            className="hero-polaroid polaroid-left"
          >
            <button
              className="notebook-preview-photo"
              type="button"
              aria-label={`${labels.preview}: ${designs[0].name}`}
              onClick={() => setPreview(designs[0])}
            >
              <Image
                src={designs[0].image}
                alt=""
                fill
                sizes="(max-width: 767px) 104px, 150px"
                priority
              />
            </button>
          </TapePhoto>
          <TapePhoto
            note={scrapbook.photoNotes[1]}
            tone="pink"
            className="hero-polaroid polaroid-right"
          >
            <button
              className="notebook-preview-photo invitation-polaroid"
              type="button"
              aria-label={`${labels.preview}: ${designs[2].name}`}
              onClick={() => setPreview(designs[2])}
            >
              <InvitationArtwork design={designs[2]} priority />
            </button>
          </TapePhoto>
        </div>
        <ul className="hero-highlights">
          {scrapbook.highlights.map((highlight) => (
            <li key={highlight}>
              <Check size={16} aria-hidden="true" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
        <p className="notebook-hero-description">
          {descriptionStart}
          <mark>{hero.descriptionHighlight}</mark>
          {descriptionEnd}
        </p>
        <div className="notebook-hero-actions">
          <Button href="#designs" size="lg">
            <span>{labels.createInvitation}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Button>
          <a href="#how-it-works" className="notebook-hand-link">
            <BookOpen size={17} aria-hidden="true" />
            <span>{labels.viewGuide}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <Sparkle
          className="notebook-doodle notebook-doodle-one"
          size={24}
          strokeWidth={1}
          aria-hidden="true"
        />
        <Flower2
          className="notebook-doodle notebook-doodle-two"
          size={26}
          strokeWidth={1.2}
          aria-hidden="true"
        />
      </div>
      <svg
        className="notebook-section-scribble"
        viewBox="0 0 1200 45"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 37 Q580 -17 1200 32"
          stroke="currentColor"
          strokeWidth="0.7"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 41 Q610 -9 1200 35"
          stroke="currentColor"
          strokeWidth="0.5"
          vectorEffect="non-scaling-stroke"
          opacity="0.6"
        />
      </svg>
    </section>
  );
}
