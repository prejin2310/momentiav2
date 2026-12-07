import {
  ArrowUpRight,
  LockKeyhole,
  NotebookPen,
  AlertCircle,
} from "lucide-react";
import { Button, EmptyState } from "@repo/ui/components";
import { dashboardContent as copy } from "@repo/content";
import {
  dashboardConfig,
  getStudioDraftsUrl,
  routesConfig,
} from "@repo/config";
import { LineGrid } from "@repo/ui/grids";

export function PageHeading({ title, description, eyebrow, children }) {
  return (
    <header className="dashboard-heading">
      <LineGrid className="dashboard-heading-grid" />
      {eyebrow && <p className="dashboard-hand">{eyebrow}</p>}
      <div>
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
export function CreateButton() {
  return (
    <Button
      appearance="paper"
      href={dashboardConfig.createHref}
      tone="yellow"
      icon={<ArrowUpRight size={18} />}
    >
      {copy.create}
    </Button>
  );
}
export function PrivacyNote() {
  return (
    <aside className="dashboard-privacy">
      <LockKeyhole size={21} aria-hidden="true" />
      <div>
        <h2>{copy.privacy.title}</h2>
        <p>{copy.privacy.description}</p>
        <p className="dashboard-small">{copy.privacy.warning}</p>
      </div>
    </aside>
  );
}
export function DraftsBridge() {
  return (
    <>
      <PageHeading
        title={copy.drafts.title}
        description={copy.drafts.description}
      />
      <section className="dashboard-drafts-bridge">
        <div className="dashboard-draft-icon">
          <NotebookPen size={45} aria-hidden="true" />
        </div>
        <div>
          <p className="dashboard-hand">{copy.drafts.description}</p>
          <h2>{copy.drafts.heading}</h2>
          <p>{copy.drafts.body}</p>
          <ul>
            {copy.drafts.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <div className="dashboard-actions">
            <Button
              appearance="paper"
              href={getStudioDraftsUrl()}
              tone="yellow"
            >
              {copy.drafts.open}
            </Button>
            <CreateButton />
          </div>
        </div>
      </section>
      <p className="dashboard-origin-note">{copy.drafts.originNote}</p>
      <section className="dashboard-backup-note">
        <h2>{copy.drafts.backup}</h2>
        <p>{copy.drafts.backupBody}</p>
      </section>
      <PrivacyNote />
    </>
  );
}
export function DashboardError({ children }) {
  return (
    <EmptyState
      title={copy.error.title}
      description={copy.error.description}
      icon={<AlertCircle size={25} />}
    >
      {children ?? (
        <Button
          appearance="paper"
          href={routesConfig.web.dashboard}
          variant="outline"
        >
          {copy.retry}
        </Button>
      )}
    </EmptyState>
  );
}
export const dateLabel = (value, timeZone = "UTC") =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone,
      }).format(new Date(value.length === 10 ? `${value}T12:00:00Z` : value))
    : copy.unavailable;
export const moneyLabel = (paise) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    paise / 100,
  );
