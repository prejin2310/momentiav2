import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { aboutContent as copy, homeContent } from "@repo/content";
import { routesConfig } from "@repo/config";
import { Button, PaperSticker, TapePhoto } from "@repo/ui/components";
import { WordHighlight } from "@repo/ui/animations";
import { InvitationArtwork } from "../home/InvitationArtwork.jsx";
import { SitePageShell } from "./SitePageShell.jsx";

function StoryPhoto({ photo, priority = false, tone = "yellow" }) {
  return (
    <TapePhoto tone={tone} className="information-photo">
      <Image
        src={photo.src}
        alt={photo.alt}
        width={960}
        height={1100}
        sizes="(max-width: 767px) 90vw, 42vw"
        priority={priority}
      />
    </TapePhoto>
  );
}

export function AboutPage() {
  const designs = copy.showcase.templateIds
    .map((id) => homeContent.designs.find((design) => design.id === id))
    .filter(Boolean);
  return (
    <SitePageShell className="about-page">
      <section
        className="information-hero page-container"
        aria-labelledby="about-title"
        data-enter
      >
        <div className="information-hero-copy">
          <p className="information-eyebrow">{copy.eyebrow}</p>
          <h1 id="about-title">{copy.heading}</h1>
          <p className="information-lead">{copy.description}</p>
          <div className="information-actions">
            <Button
              href={`${routesConfig.web.home}#designs`}
              icon={<ArrowUpRight size={18} />}
            >
              {copy.labels.browse}
            </Button>
            <a href="#our-story" className="information-text-link">
              {copy.labels.story}
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <p className="information-hand-note">{copy.heroNote}</p>
        </div>
        <StoryPhoto photo={copy.heroPhoto} priority />
      </section>

      <section
        id="our-story"
        className="information-story information-section page-container"
        aria-labelledby="story-title"
      >
        <div>
          <p className="information-eyebrow">{copy.story.eyebrow}</p>
          <h2 id="story-title">{copy.story.heading}</h2>
          <div className="information-story-copy">
            {copy.story.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <StoryPhoto photo={copy.storyPhoto} tone="mint" />
      </section>

      <section
        className="information-purpose information-section page-container"
        aria-label={copy.purpose.map((item) => item.label).join(" & ")}
      >
        {copy.purpose.map((item) => (
          <article key={item.id}>
            <PaperSticker tone={item.tone}>{item.label}</PaperSticker>
            <h2>{item.heading}</h2>
            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <section
        className="information-section page-container"
        aria-labelledby="difference-title"
      >
        <p className="information-eyebrow">{copy.differences.eyebrow}</p>
        <h2 id="difference-title">{copy.differences.heading}</h2>
        <div className="information-benefits">
          {copy.differences.items.map((item, index) => (
            <article key={item.label}>
              <span className="information-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>
                <PaperSticker tone={item.tone}>{item.label}</PaperSticker>
              </h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className="information-section page-container"
        aria-labelledby="showcase-title"
      >
        <p className="information-eyebrow">{copy.showcase.eyebrow}</p>
        <h2 id="showcase-title">{copy.showcase.heading}</h2>
        <p className="information-section-description">
          {copy.showcase.description}
        </p>
        <div className="information-showcase">
          {designs.map((design) => (
            <article key={design.id}>
              <div className="information-showcase-heading">
                <h3>{design.name}</h3>
                <ArrowUpRight size={18} aria-hidden="true" />
              </div>
              <a
                href={routesConfig.web[design.demoRoute]}
                aria-label={`${copy.showcase.previewLabel}: ${design.name}`}
                className="information-invitation-preview"
              >
                <InvitationArtwork design={design} />
              </a>
              <Button
                href={routesConfig.web[design.demoRoute]}
                variant="outline"
              >
                {copy.showcase.previewLabel}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Button>
            </article>
          ))}
        </div>
      </section>

      <section
        className="information-closing information-section page-container"
        aria-labelledby="about-cta"
      >
        <p className="information-eyebrow">{copy.closing.eyebrow}</p>
        <h2 id="about-cta">
          <WordHighlight>{copy.closing.heading}</WordHighlight>
        </h2>
        <p>{copy.closing.description}</p>
        <Button
          href={`${routesConfig.web.home}#designs`}
          size="lg"
          tone="yellow"
        >
          {copy.closing.action}
          <ArrowUpRight size={18} aria-hidden="true" />
        </Button>
      </section>
    </SitePageShell>
  );
}
