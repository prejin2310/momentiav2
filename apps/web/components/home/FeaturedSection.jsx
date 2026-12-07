"use client";

import { useRef } from "react";
import { filterDesigns } from "./filter-designs.js";
import { homeContent } from "@repo/content";
import { routesConfig, getStudioUrl } from "@repo/config";
import { ThemeCard, Pagination } from "@repo/ui/components";
import { InvitationArtwork } from "./InvitationArtwork.jsx";
import { SectionHeading } from "./SectionHeading.jsx";
import { useHome } from "./HomeProvider.jsx";

export function FeaturedSection() {
  const {
    occasion,
    searchQuery,
    catalogPage,
    setCatalogPage,
    chooseOccasion,
    setPreview,
    customize,
  } = useHome();
  const { designs, featured, occasions, labels } = homeContent;
  const grid = useRef(null);
  const filtered = filterDesigns(designs, { occasion, query: searchQuery });
  const pageCount = Math.max(1, Math.ceil(filtered.length / featured.pageSize));
  const page = Math.min(catalogPage, pageCount);
  const offset = (page - 1) * featured.pageSize;
  const visible = filtered.slice(offset, offset + featured.pageSize);
  function changePage(nextPage) {
    if (nextPage === page || nextPage < 1 || nextPage > pageCount) return;
    setCatalogPage(nextPage);
    requestAnimationFrame(() => {
      grid.current?.focus({ preventScroll: true });
      document.getElementById("designs")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    });
  }

  return (
    <section
      id="designs"
      className="home-section featured-section"
      aria-labelledby="featured-heading"
    >
      <div className="page-container">
        <SectionHeading
          id="featured-heading"
          eyebrow={homeContent.scrapbook.featuredNote}
          title={homeContent.scrapbook.featuredTitle}
        />
        <div
          className="design-filters"
          role="group"
          aria-label={featured.filtersLabel}
        >
          <button
            type="button"
            aria-pressed={occasion === "all"}
            onClick={() => chooseOccasion("all")}
          >
            {labels.all}
          </button>
          {occasions.items.map((item) => (
            <button
              type="button"
              key={item.id}
              aria-pressed={occasion === item.id}
              onClick={() => chooseOccasion(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={occasion === "premium"}
            onClick={() => chooseOccasion("premium")}
          >
            {featured.premiumLabel}
          </button>
        </div>
        <p className="catalog-result-meta" aria-live="polite">
          {filtered.length ? offset + 1 : 0}&ndash;
          {Math.min(offset + featured.pageSize, filtered.length)} /{" "}
          {filtered.length}
          <span className="sr-only"> {labels.designsFound}</span>
        </p>
        {!filtered.length && (
          <p className="catalog-empty">{homeContent.search.empty}</p>
        )}
        <div
          className="design-grid grid"
          ref={grid}
          tabIndex={-1}
          role="region"
          aria-labelledby="featured-heading"
        >
          {visible.map((design) => (
            <ThemeCard
              key={design.id}
              layout="portrait"
              title={design.name}
              id={"design-" + design.id}
              category={design.occasion}
              price={design.price}
              badge={design.badge}
              backdrop={design.backdrop}
              previewLabel={labels.preview}
              customizeLabel={labels.customize}
              customizeHref={
                design.demoRoute ? getStudioUrl(design.id) : undefined
              }
              samplePriceLabel={labels.samplePrice}
              previewHref={
                design.demoRoute
                  ? routesConfig.web[design.demoRoute]
                  : undefined
              }
              onPreview={
                design.demoRoute ? undefined : () => setPreview(design)
              }
              onCustomize={
                design.demoRoute ? undefined : () => customize(design)
              }
            >
              <InvitationArtwork design={design} />
            </ThemeCard>
          ))}
        </div>
        {filtered.length > 0 && (
          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={changePage}
            labels={featured.pagination}
          />
        )}
      </div>
    </section>
  );
}
