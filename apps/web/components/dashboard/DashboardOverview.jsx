import Link from "next/link";
import { Send, ReceiptText, ArrowUpRight } from "lucide-react";
import { dashboardContent as copy } from "@repo/content";
import { getStudioDraftsUrl, routesConfig } from "@repo/config";
import { EmptyState } from "@repo/ui/components";
import {
  PageHeading,
  CreateButton,
  PrivacyNote,
  DashboardError,
} from "./DashboardParts.jsx";
import { RecordList } from "./DashboardRecords.jsx";

export function DashboardOverview({ profile, totals, invitations, orders }) {
  const name = profile.error
    ? null
    : profile.displayName?.trim().split(/\s+/)[0];
  return (
    <>
      <PageHeading
        eyebrow={copy.overview.eyebrow}
        title={`${copy.overview.title}, ${name || copy.overview.fallbackName}.`}
        description={copy.overview.description}
      >
        <CreateButton />
      </PageHeading>
      {totals.error ? (
        <DashboardError />
      ) : (
        <>
          <dl className="dashboard-metrics">
            {[
              totals.published,
              totals.active,
              totals.expired,
              totals.views,
            ].map((value, index) => (
              <div key={copy.metrics[index]}>
                <dt>{copy.metrics[index]}</dt>
                <dd>{new Intl.NumberFormat("en-IN").format(value)}</dd>
                <span className="dashboard-metric-index" aria-hidden="true">
                  0{index + 1}
                </span>
              </div>
            ))}
          </dl>
          <p className="dashboard-metrics-note">
            {copy.metricsNote} {copy.measuredAt}:{" "}
            {new Intl.DateTimeFormat("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "UTC",
            }).format(new Date(totals.measuredAt))}
            .
          </p>
        </>
      )}
      <section className="dashboard-continue">
        <div>
          <span className="dashboard-hand">{copy.drafts.description}</span>
          <h2>{copy.drafts.heading}</h2>
          <p>{copy.drafts.originNote}</p>
        </div>
        <Button
          appearance="paper"
          href={getStudioDraftsUrl()}
          variant="outline"
          icon={<ArrowUpRight size={18} />}
        >
          {copy.continue}
        </Button>
      </section>
      <section className="dashboard-record-section">
        <div className="dashboard-section-heading">
          <h2>{copy.recentInvitations}</h2>
          <Link prefetch={false} href={routesConfig.web.dashboardInvitations}>
            {copy.seeAll}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {invitations.error ? (
          <DashboardError />
        ) : invitations.items.length ? (
          <RecordList
            items={invitations.items}
            asOf={Date.parse(invitations.asOf)}
          />
        ) : (
          <EmptyState
            headingAs="h3"
            title={copy.invitations.emptyTitle}
            description={copy.invitations.emptyDescription}
            icon={<Send size={26} />}
          >
            <CreateButton />
          </EmptyState>
        )}
      </section>
      <section className="dashboard-record-section">
        <div className="dashboard-section-heading">
          <h2>{copy.recentOrders}</h2>
          <Link prefetch={false} href={routesConfig.web.orders}>
            {copy.seeAll}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {orders.error ? (
          <DashboardError />
        ) : orders.items.length ? (
          <RecordList resource="orders" items={orders.items} />
        ) : (
          <EmptyState
            headingAs="h3"
            title={copy.orders.emptyTitle}
            description={copy.orders.emptyDescription}
            icon={<ReceiptText size={26} />}
          />
        )}
      </section>
      <PrivacyNote />
    </>
  );
}
