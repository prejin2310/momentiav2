"use client";

import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Button } from "./Button.jsx";
import "./primitives.css";
import "./theme-card.css";

/** A reusable design listing: presentation and callbacks, without catalog logic. */
export function ThemeCard({
  id,
  layout = "default",
  title,
  category,
  price,
  badge,
  backdrop,
  previewLabel,
  customizeLabel,
  samplePriceLabel,
  sequence,
  onPreview,
  previewHref,
  onCustomize,
  customizeHref,
  children,
}) {
  const PreviewElement = previewHref ? "a" : "button";
  return (
    <article id={id} className="theme-card" data-layout={layout}>
      {sequence && (
        <span className="theme-card-folder-label" aria-hidden="true">
          {sequence}
          <span>{category}</span>
        </span>
      )}
      <PreviewElement
        {...(previewHref ? { href: previewHref } : { type: "button" })}
        className="theme-card-visual"
        data-backdrop={backdrop}
        onClick={onPreview}
        aria-label={`${previewLabel}: ${title}`}
      >
        {badge && <span className="theme-card-badge">{badge}</span>}
        {sequence && (
          <span className="theme-card-sequence" aria-hidden="true">
            {sequence}
          </span>
        )}
        <span className="theme-card-art">
          {layout === "portrait" ? (
            <span className="theme-card-thumbnail">{children}</span>
          ) : (
            children
          )}
        </span>
        <span className="theme-card-zoom" aria-hidden="true">
          <ArrowUpRight size={20} />
        </span>
      </PreviewElement>
      <div className="theme-card-description">
        <div>
          <p className="theme-card-category">{category}</p>
          <h3>{title}</h3>
        </div>
        {price && (
          <p className="theme-card-price">
            <span className="sr-only">{samplePriceLabel}: </span>
            {price}
          </p>
        )}
      </div>
      <div className="theme-card-actions">
        <Button
          variant="outline"
          onClick={onPreview}
          href={previewHref}
          aria-label={`${previewLabel}: ${title}`}
        >
          <span className="theme-card-action-label">{previewLabel}</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Button>
        {(onCustomize || customizeHref) && (
          <Button
            variant={layout === "portrait" ? "primary" : "ghost"}
            onClick={onCustomize}
            href={customizeHref}
            aria-label={`${customizeLabel}: ${title}`}
          >
            <span className="theme-card-action-label">{customizeLabel}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Button>
        )}
      </div>
    </article>
  );
}
