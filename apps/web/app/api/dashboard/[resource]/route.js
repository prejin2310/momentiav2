import { withApiAuthorization } from "@repo/auth/server";
import { validatedQuery, secureJSON, deny } from "@repo/firebase/security";
import { readDashboard } from "../../../../lib/dashboard.server.js";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = withApiAuthorization(
  "web",
  { scope: "customer-dashboard" },
  async (request, context) => {
    const { resource } = await context.params;
    if (!["invitations", "orders", "overview"].includes(resource))
      deny("missing", 404);
    const query = validatedQuery(request, {
      optional:
        resource === "overview"
          ? []
          : ["afterId", ...(resource === "invitations" ? ["group"] : [])],
    });
    if (query.group && !["all", "active", "expired"].includes(query.group))
      deny("invalid", 400);
    return secureJSON(await readDashboard(resource, query));
  },
);
