"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { OccasionCard } from "@repo/ui/components";
import { LineGrid } from "@repo/ui/backgrounds";
import { homeContent } from "@repo/content";
import { SectionHeading } from "./SectionHeading.jsx";
import { useHome } from "./HomeProvider.jsx";

export function OccasionsSection() {
  const rail = useRef(null);
  const { occasion, chooseOccasion, setSearchQuery } = useHome();
  const { occasions, labels } = homeContent;
  const scroll = (direction) =>
    rail.current?.scrollBy({
      left: direction * 280,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  return (
    <section
      id="occasions"
      className="home-section occasion-section"
      aria-labelledby="occasion-heading"
    >
      <div className="page-container">
        <div className="occasion-folder">
          <span className="occasion-folder-tab">
            {occasions.collectionLabel}
          </span>
          <LineGrid className="occasion-folder-lines" />
          <div className="occasion-folder-content">
            <SectionHeading
              id="occasion-heading"
              title={occasions.heading}
              description={occasions.description}
            >
              <div className="rail-controls">
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => scroll(-1)}
                  aria-label={labels.previous}
                >
                  <ArrowLeft size={19} aria-hidden="true" />
                </button>
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => scroll(1)}
                  aria-label={labels.next}
                >
                  <ArrowRight size={19} aria-hidden="true" />
                </button>
              </div>
            </SectionHeading>
            <div className="occasion-rail" ref={rail}>
              {occasions.items.map((item, index) => (
                <OccasionCard
                  href="#designs"
                  key={item.id}
                  label={item.label}
                  tone={item.tone}
                  number={String(index + 1).padStart(2, "0")}
                  selected={occasion === item.id}
                  onClick={() => {
                    setSearchQuery("");
                    chooseOccasion(item.id);
                  }}
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 767px) 190px, (max-width: 1200px) 16vw, 210px"
                  />
                </OccasionCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
