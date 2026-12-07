import { redirect } from "next/navigation";
import { routesConfig } from "@repo/config";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default function Page() {
  redirect(routesConfig.web.dashboardInvitations);
}
