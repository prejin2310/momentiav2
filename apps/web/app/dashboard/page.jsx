import { loadDashboard } from "../../lib/dashboard.server.js";
import { DashboardOverview } from "../../components/dashboard/DashboardOverview.jsx";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function Page() {
  const [profile, totals, invitations, orders] = await Promise.all([
    loadDashboard("profile"),
    loadDashboard("overview"),
    loadDashboard("invitations", { limit: 3 }),
    loadDashboard("orders", { limit: 3 }),
  ]);
  return (
    <DashboardOverview
      profile={profile}
      totals={totals}
      invitations={invitations}
      orders={orders}
    />
  );
}
