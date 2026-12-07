import { requireSession } from "@repo/auth/server";
import { dashboardContent } from "@repo/content";
import { DashboardShell } from "../../components/dashboard/DashboardShell.jsx";
import "./dashboard.css";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata = {
  ...dashboardContent.metadata,
  robots: { index: false, follow: false, nocache: true },
};
export default async function DashboardLayout({ children }) {
  const user = await requireSession("web", "/dashboard");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
