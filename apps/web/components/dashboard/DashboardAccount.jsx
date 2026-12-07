"use client";
import { useAuth } from "@repo/auth";
import { dashboardContent as copy } from "@repo/content";
import { socialConfig, dashboardConfig } from "@repo/config";
import { ProfileAvatar, Button, Accordion } from "@repo/ui/components";
import {
  PageHeading,
  DashboardError,
  PrivacyNote,
  dateLabel,
} from "./DashboardParts.jsx";

export function DashboardProfile({ profile }) {
  const { signOut, operation } = useAuth();
  return (
    <>
      <PageHeading
        title={copy.profile.title}
        description={copy.profile.description}
      />
      {profile.error ? (
        <DashboardError />
      ) : (
        <section className="dashboard-profile">
          <div className="dashboard-profile-identity">
            <ProfileAvatar
              seed={profile.uid}
              photoURL={profile.photoURL}
              size="lg"
              label={copy.account}
            />
            <div>
              <h2>{profile.displayName || copy.profile.title}</h2>
              <p>{copy.profile.google}</p>
            </div>
          </div>
          <dl className="dashboard-detail-list">
            {[
              [copy.profile.name, profile.displayName || copy.unavailable],
              [copy.profile.email, profile.email || copy.unavailable],
              [copy.profile.created, dateLabel(profile.createdAt)],
              [copy.profile.method, copy.profile.google],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>{copy.profile.note}</p>
          <Button
            appearance="paper"
            variant="outline"
            onClick={() => void signOut()}
            loading={operation === "signOut"}
          >
            {copy.signOut}
          </Button>
        </section>
      )}
      <PrivacyNote />
    </>
  );
}
export function DashboardHelp() {
  return (
    <>
      <PageHeading
        title={copy.help.title}
        description={copy.help.description}
      />
      <Accordion
        variant="paper"
        items={copy.help.items.map((item, index) => ({
          id: String(index),
          question: item.title,
          answer: item.body,
        }))}
      />
      <div className="dashboard-actions dashboard-support-actions">
        <Button
          appearance="paper"
          href={dashboardConfig.faqHref}
          variant="outline"
        >
          {copy.help.faq}
        </Button>
        {socialConfig.contact.email && (
          <Button
            appearance="paper"
            href={`mailto:${socialConfig.contact.email}`}
            tone="yellow"
          >
            {copy.help.contact}
          </Button>
        )}
      </div>
      <PrivacyNote />
    </>
  );
}
