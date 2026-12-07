"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { homeContent } from "@repo/content";
import { AnimatedSwap } from "@repo/ui/animations";
import { InvitationArtwork } from "./InvitationArtwork.jsx";
import { useHome } from "./HomeProvider.jsx";

export function HeroInvitationScene() {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(true);
  const { setPreview, customize } = useHome();
  const { designs, hero, labels } = homeContent;
  const design = designs[selected];
  return (
    <div className="invitation-scene" data-open={open}>
      <div className="scene-edition">
        <span className="scene-edition-line" />
        {hero.edition}
        <Plus size={13} aria-hidden="true" />
      </div>
      <div className="scene-orbit scene-orbit-outer" aria-hidden="true" />
      <div className="scene-orbit scene-orbit-inner" aria-hidden="true" />
      <div className="scene-photo-note" aria-hidden="true">
        <Image src={design.image} alt="" fill sizes="120px" />
        <span>{design.demo.monogram}</span>
      </div>
      <svg
        className="scene-botanical"
        viewBox="0 0 180 280"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M82 260C84 207 101 172 83 125C70 92 58 63 74 18M84 211C45 203 25 177 25 148C53 152 80 175 84 211ZM91 185C124 175 147 147 144 118C115 129 95 154 91 185ZM83 132C47 124 34 97 36 73C64 82 82 106 83 132ZM69 76C94 64 108 42 103 18C80 31 70 51 69 76Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <div className="envelope-back" aria-hidden="true" />
      <div className="envelope-card" id="hero-invitation-card">
        <AnimatedSwap swapKey={design.id} className="envelope-card-art">
          <InvitationArtwork design={design} priority />
        </AnimatedSwap>
      </div>
      <div className="envelope-front" aria-hidden="true">
        <span className="envelope-fold-left" />
        <span className="envelope-fold-right" />
        <span className="envelope-fold-bottom" />
      </div>
      <div className="envelope-flap" aria-hidden="true" />
      <button
        type="button"
        className="envelope-seal"
        aria-label={open ? hero.closeEnvelope : hero.openEnvelope}
        aria-expanded={open}
        aria-controls="hero-invitation-card"
        onClick={() => setOpen(!open)}
      >
        <span className="seal-outer" aria-hidden="true" />
        <Heart size={22} strokeWidth={1.25} aria-hidden="true" />
        <span>{hero.personalSeal}</span>
      </button>
      <button
        type="button"
        className="scene-preview-link"
        onClick={() => setPreview(design)}
      >
        {labels.preview}
        <ArrowUpRight size={15} aria-hidden="true" />
      </button>
      <span className="scene-handwriting" aria-hidden="true">
        {hero.sceneFooter}
      </span>
      <div
        className="scene-style-selector"
        role="group"
        aria-label={hero.chooseStyle}
      >
        {designs.slice(0, 3).map((item, index) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={selected === index}
            onClick={() => {
              setSelected(index);
              setOpen(true);
            }}
          >
            <span data-colour={item.backdrop} />
            {item.occasion}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="scene-customize-link"
        onClick={() => customize(design)}
      >
        {hero.studioLink}
        <ArrowUpRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
