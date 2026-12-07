"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  ImagePlus,
  Palette,
  Type,
  RotateCcw,
  Copy,
  Check,
  MoreHorizontal,
  Smartphone,
  MousePointer2,
} from "lucide-react";
import { homeContent } from "@repo/content";
import { siteConfig } from "@repo/config";
import { Button, TextField } from "@repo/ui/components";
import { Reveal } from "@repo/ui/animations";
import { FadedGrid } from "@repo/ui/backgrounds";
import { InvitationArtwork } from "./InvitationArtwork.jsx";
import { StudioSteps } from "./StudioSteps.jsx";
import { SectionHeading } from "./SectionHeading.jsx";
import { useHome } from "./HomeProvider.jsx";

export function CustomizationSection() {
  const { selected, draft, updateDraft, resetDraft, uploadPhoto, copyDetails } =
    useHome();
  const uploadInput = useRef(null);
  const { studio } = homeContent;
  return (
    <section
      id="how-it-works"
      className="home-section studio-section"
      aria-labelledby="studio-heading"
    >
      <div className="page-container">
        <SectionHeading
          id="studio-heading"
          eyebrow={studio.eyebrow}
          title={studio.heading}
          highlight={studio.headingHighlight}
          className="heading-centered"
        />
        <StudioSteps />
        <aside
          className="studio-privacy-note"
          aria-label={homeContent.privacy.title}
        >
          <h3>{homeContent.privacy.title}</h3>
          <p>{homeContent.privacy.description}</p>
          <p>{homeContent.privacy.detail}</p>
        </aside>
        <div id="customize" className="studio-editor-anchor">
          <Reveal className="studio-stage">
            <div className="studio-window">
              <div className="studio-toolbar">
                <span className="studio-brand">
                  <Image
                    src={siteConfig.logo.src}
                    width={23}
                    height={23}
                    alt=""
                  />
                  {studio.appTitle}
                </span>
                <span className="studio-demo-label">{studio.demoLabel}</span>
                <span className="studio-toolbar-dots" aria-hidden="true">
                  <MoreHorizontal size={18} />
                </span>
              </div>
              <div className="studio-workspace">
                <nav
                  className="studio-sidebar"
                  aria-label={studio.desktopLabel}
                >
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById("celebration-name")?.focus()
                    }
                    aria-label={studio.sidebar[0]}
                  >
                    <Type size={19} aria-hidden="true" />
                    <span>{studio.sidebar[0]}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => uploadInput.current?.click()}
                    aria-label={studio.sidebar[1]}
                  >
                    <ImagePlus size={19} aria-hidden="true" />
                    <span>{studio.sidebar[1]}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById("studio-colours")?.focus()
                    }
                    aria-label={studio.sidebar[2]}
                  >
                    <Palette size={19} aria-hidden="true" />
                    <span>{studio.sidebar[2]}</span>
                  </button>
                </nav>
                <div className="studio-properties">
                  <div className="studio-panel-title">
                    <span>{studio.draftLabel}</span>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={studio.resetAction}
                      title={studio.resetAction}
                      onClick={resetDraft}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <TextField
                    id="celebration-name"
                    label={studio.nameLabel}
                    value={draft.names}
                    placeholder={studio.namePlaceholder}
                    maxLength={48}
                    onChange={(event) =>
                      updateDraft("names", event.target.value)
                    }
                  />
                  <div className="studio-photo-control">
                    <p>{studio.photoLabel}</p>
                    <div className="studio-photo-choices flex">
                      {studio.photos.map((photo) => (
                        <button
                          type="button"
                          key={photo.src}
                          aria-pressed={draft.photo === photo.src}
                          aria-label={photo.label}
                          onClick={() => updateDraft("photo", photo.src)}
                        >
                          <Image
                            src={photo.src}
                            width={72}
                            height={64}
                            alt=""
                          />
                          {draft.photo === photo.src && (
                            <span aria-hidden="true">
                              <Check size={12} />
                            </span>
                          )}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="upload-photo-button"
                        onClick={() => uploadInput.current?.click()}
                        aria-label={studio.changePhoto}
                      >
                        <ImagePlus size={19} aria-hidden="true" />
                      </button>
                    </div>
                    <input
                      ref={uploadInput}
                      type="file"
                      className="sr-only"
                      aria-label={studio.changePhoto}
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => {
                        uploadPhoto(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />
                    <p className="studio-field-hint">{studio.photoHint}</p>
                  </div>
                  <fieldset
                    id="studio-colours"
                    tabIndex={-1}
                    className="studio-colours"
                  >
                    <legend>{studio.colorLabel}</legend>
                    <div>
                      {studio.swatches.map((swatch) => (
                        <button
                          type="button"
                          key={swatch.value}
                          aria-label={swatch.label}
                          aria-pressed={draft.accent === swatch.value}
                          style={{ "--swatch": swatch.value }}
                          onClick={() => updateDraft("accent", swatch.value)}
                        >
                          {draft.accent === swatch.value && (
                            <Check size={14} aria-hidden="true" />
                          )}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <TextField
                    label={studio.dateLabel}
                    type="date"
                    value={draft.date}
                    onChange={(event) =>
                      updateDraft("date", event.target.value)
                    }
                  />
                  <TextField
                    label={studio.venueLabel}
                    value={draft.venue}
                    placeholder={studio.venuePlaceholder}
                    maxLength={64}
                    onChange={(event) =>
                      updateDraft("venue", event.target.value)
                    }
                  />
                </div>
                <div className="studio-canvas">
                  <FadedGrid />
                  <div className="studio-canvas-label">
                    <span className="live-indicator" />
                    {studio.liveLabel}
                  </div>
                  <div className="studio-canvas-invitation">
                    <InvitationArtwork design={selected} draft={draft} />
                  </div>
                  <div className="studio-cursor" aria-hidden="true">
                    <MousePointer2 size={22} />
                    <span>{studio.browserLabel}</span>
                  </div>
                </div>
              </div>
              <div className="studio-status">
                <span>
                  <Check size={13} aria-hidden="true" />
                  {studio.updatedLabel}
                </span>
                <span className="studio-status-icon" aria-hidden="true">
                  <Smartphone size={13} />
                </span>
              </div>
            </div>
            <div className="studio-mobile-preview">
              <div className="phone-shell">
                <div className="phone-island" aria-hidden="true" />
                <div className="phone-screen">
                  <InvitationArtwork design={selected} draft={draft} />
                </div>
                <div className="phone-home-indicator" aria-hidden="true" />
              </div>
              <p>
                <Smartphone size={13} aria-hidden="true" />
                {studio.mobileLabel}
              </p>
            </div>
          </Reveal>
        </div>
        <div className="studio-bottom">
          <Button variant="outline" onClick={copyDetails}>
            <Copy size={16} aria-hidden="true" />
            {studio.copyAction}
          </Button>
        </div>
      </div>
    </section>
  );
}
