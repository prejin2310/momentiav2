import { notFound } from "next/navigation";
import { dashboardContent as copy } from "@repo/content";
import { loadDashboard } from "../../../lib/dashboard.server.js";
import {
  PageHeading,
  CreateButton,
  DraftsBridge,
  PrivacyNote,
} from "../../../components/dashboard/DashboardParts.jsx";
import { DashboardRecords } from "../../../components/dashboard/DashboardRecords.jsx";
import {
  DashboardProfile,
  DashboardHelp,
} from "../../../components/dashboard/DashboardAccount.jsx";
export default async function Page({ params }) {
  const { section } = await params;
  if (section === "drafts") return <DraftsBridge />;
  if (section === "help") return <DashboardHelp />;
  if (section === "profile")
    return <DashboardProfile profile={await loadDashboard("profile")} />;
  if (!["invitations", "orders"].includes(section)) notFound();
  const page = await loadDashboard(
    section,
    section === "invitations" ? { group: "active" } : {},
  );
  return (
    <>
      <PageHeading
        title={copy[section].title}
        description={copy[section].description}
      >
        {section === "invitations" && <CreateButton />}
      </PageHeading>
      <DashboardRecords key={section} resource={section} initialPage={page} />
      <PrivacyNote />
    </>
  );
}
