"use client";

import { useEffect, useRef, useState } from "react";
import {
  InvitationSection,
  SectionHeading,
  InvitationPhoto,
} from "../../components/InvitationSection.jsx";

export function LoveStory({ copy, reducedMotion }) {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const element = root.current;
    const view = element.ownerDocument.defaultView;
    let frame;
    const update = () => {
      frame = undefined;
      const chapters = [...element.querySelectorAll("[data-story-chapter]")];
      const nearest = chapters.reduce(
        (best, node, index) =>
          Math.abs(node.getBoundingClientRect().top - view.innerHeight * 0.42) <
          best.distance
            ? {
                index,
                distance: Math.abs(
                  node.getBoundingClientRect().top - view.innerHeight * 0.42,
                ),
              }
            : best,
        { index: 0, distance: Infinity },
      );
      setActive(nearest.index);
    };
    const schedule = () => {
      if (!frame) frame = view.requestAnimationFrame(update);
    };
    view.addEventListener("scroll", schedule, { passive: true });
    view.addEventListener("resize", schedule);
    update();
    return () => {
      view.removeEventListener("scroll", schedule);
      view.removeEventListener("resize", schedule);
      if (frame) view.cancelAnimationFrame(frame);
    };
  }, [copy.chapters]);
  return (
    <InvitationSection
      id="story"
      className="ev-story"
      data-moment="pinned-chapters"
    >
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.introduction}
      />
      <div ref={root} className="ev-story-layout" data-still={reducedMotion}>
        <div className="ev-story-chapters">
          {copy.chapters.map((chapter, index) => (
            <article
              key={chapter.id ?? `${chapter.year}-${index}`}
              className="ev-story-chapter"
              data-story-chapter
              data-active={active === index}
            >
              <span className="ev-chapter-year">{chapter.year}</span>
              <h3>{chapter.title}</h3>
              <p>{chapter.description}</p>
              <div className="ev-story-inline-photo">
                <InvitationPhoto image={chapter.image} />
              </div>
            </article>
          ))}
        </div>
        <div className="ev-story-visual" aria-hidden="true">
          {copy.chapters.map((chapter, index) => (
            <div
              key={chapter.id ?? `${chapter.year}-${index}`}
              className="ev-story-image"
              data-active={active === index}
            >
              <InvitationPhoto image={{ ...chapter.image, alt: "" }} />
            </div>
          ))}
          <span className="ev-story-frame" />
        </div>
      </div>
    </InvitationSection>
  );
}
