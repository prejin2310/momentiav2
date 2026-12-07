"use client";

import { siteConfig } from "@repo/config";
import { homeContent } from "@repo/content";

export function Brand({ className = "", coloursPaused = true }) {
  return (
    <a
      href="/#top"
      className={`brand ${className}`}
      aria-label={homeContent.labels.home}
      data-paused={coloursPaused}
    >
      <span>
        {siteConfig.name.toLowerCase()}
        <span className="brand-period" aria-hidden="true" />
      </span>
    </a>
  );
}
