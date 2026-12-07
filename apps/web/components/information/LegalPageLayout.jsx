import { ArrowLeft } from "lucide-react";
import { legalContent as copy } from "@repo/content";
import { navigationConfig, routesConfig } from "@repo/config";
import { Button, PaperSticker } from "@repo/ui/components";
import { SitePageShell } from "./SitePageShell.jsx";
import { LegalTableOfContents } from "./LegalTableOfContents.jsx";
import { isLegalPolicyApproved } from "./legal-publication.js";

function PolicyDate({ value }) {
  if (!value) return copy.pendingDate;
  return (
    <time dateTime={value}>
      {new Intl.DateTimeFormat("en-GB", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(`${value}T00:00:00Z`))}
    </time>
  );
}

/** Server-only publication boundary: unapproved drafts never render in production. */
export function LegalPageLayout({ content, path }) {
  const approved = isLegalPolicyApproved(content);
  const review = !approved && process.env.NODE_ENV === "development";
  const sections = approved
    ? content.sections
    : review
      ? content.reviewSections
      : [];
  return (
    <SitePageShell className="legal-page">
      <header className="legal-hero page-container" data-enter>
        <p className="information-eyebrow">{copy.eyebrow}</p>
        <h1>{content.heading}</h1>
        <p className="information-lead">{content.description}</p>
        <dl className="legal-dates">
          <div>
            <dt>{copy.effectiveDate}</dt>
            <dd>
              <PolicyDate value={approved ? content.effectiveDate : null} />
            </dd>
          </div>
          <div>
            <dt>{copy.lastUpdated}</dt>
            <dd>
              <PolicyDate
                value={
                  approved
                    ? content.lastUpdated
                    : review
                      ? content.draftUpdated
                      : null
                }
              />
            </dd>
          </div>
        </dl>
      </header>
      <div className="legal-document page-container">
        <aside className="legal-sidebar">
          {sections.length > 0 && (
            <LegalTableOfContents
              sections={sections.map(({ id, title }) => ({ id, title }))}
              label={copy.navigation}
            />
          )}
          <nav className="legal-policy-links" aria-label={copy.documents}>
            <p>{copy.documents}</p>
            {navigationConfig.legal.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={path === item.href ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
        <div className="legal-reading-column">
          {!approved && (
            <div className="legal-review-notice" role="note">
              <PaperSticker tone="yellow">
                {review ? copy.reviewTitle : copy.unavailableTitle}
              </PaperSticker>
              <p>
                {review ? copy.reviewDescription : copy.unavailableDescription}
              </p>
            </div>
          )}
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="legal-section"
              aria-labelledby={`${section.id}-heading`}
            >
              <h2 id={`${section.id}-heading`}>
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.items?.length > 0 && (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {review && section.review && (
                <div className="legal-review-item">
                  <strong>{copy.reviewLabel}</strong>
                  <p>{section.review}</p>
                </div>
              )}
            </section>
          ))}
          <Button
            href={routesConfig.web.home}
            variant="outline"
            icon={<ArrowLeft size={16} />}
          >
            {copy.returnLabel}
          </Button>
        </div>
      </div>
    </SitePageShell>
  );
}
